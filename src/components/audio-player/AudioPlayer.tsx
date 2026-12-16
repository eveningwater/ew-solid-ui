import { createEffect, onCleanup, onMount, splitProps } from 'solid-js'
import {
  createAudioPlayer,
  type AudioPlayerInstance,
  type AudioTrack,
  type PlayMode,
} from 'ew-audio-player'
import { off, on } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

/** 播放进度 / Playback progress */
export interface AudioPlayerProgress {
  currentTime: number
  /** 时长，未知时为 0 / Duration, 0 when unknown */
  duration: number
}

export interface AudioPlayerController {
  play: () => void
  pause: () => void
  /** 跳到指定秒数，自动裁剪到 [0, duration] / Seek to a second, clamped to [0, duration] */
  seek: (time: number) => void
  /** 底层厂商实例 / Underlying vendor instance */
  instance: AudioPlayerInstance
}

export interface AudioPlayerProps {
  tracks: AudioTrack[]
  volume?: number
  autoplay?: boolean
  mode?: PlayMode
  /** 全局 LRC 歌词，track.lrc 优先 / Global LRC lyrics; track.lrc takes precedence */
  lrc?: string
  class?: string
  onReady?: (player: AudioPlayerInstance | null) => void
  onPlay?: () => void
  onPause?: () => void
  onEnded?: () => void
  onTrackChange?: (index: number, track: AudioTrack) => void
  /** 播放进度变化（timeupdate），供歌词跟随 / Playback progress (timeupdate), used for lyric following */
  onTimeUpdate?: (progress: AudioPlayerProgress) => void
  /** 播放 / 暂停状态变化 / Play / pause state changes */
  onPlayingChange?: (playing: boolean) => void
  /** 时长变化 / Duration changes */
  onDurationChange?: (duration: number) => void
  /**
   * 播放控制器：拿到 play / pause / seek 与底层实例，卸载或重建时回调 null；
   * 业务不必再直接操作 player.audio 这种内部细节
   * Playback controller exposing play / pause / seek and the vendor instance; it is called
   * with null on unmount or rebuild so consumers never have to reach into player.audio.
   */
  controllerRef?: (controller: AudioPlayerController | null) => void
}

/**
 * 音频播放器：宿主容器 + ew-audio-player 实例。
 * 歌词、播放列表与模式切换由厂商渲染；tracks / autoplay / lrc 变化时重建，
 * volume 与 mode 走实例能力，避免打断播放。
 * Audio player: a host container plus an ew-audio-player instance.
 * Lyrics, playlist and mode switching are rendered by the vendor; changes to
 * tracks / autoplay / lrc rebuild the instance, while volume and mode go through
 * the instance API so playback is not interrupted.
 */
export function AudioPlayer(props: AudioPlayerProps) {
  const [local] = splitProps(props, [
    'tracks',
    'volume',
    'autoplay',
    'mode',
    'lrc',
    'class',
    'onReady',
    'onPlay',
    'onPause',
    'onEnded',
    'onTrackChange',
    'onTimeUpdate',
    'onPlayingChange',
    'onDurationChange',
    'controllerRef',
  ])

  let hostEl: HTMLDivElement | undefined
  let player: AudioPlayerInstance | undefined
  let signature = ''
  let currentIndex = -1

  const currentSignature = () =>
    JSON.stringify([local.tracks, local.autoplay ?? false, local.lrc ?? ''])

  const resolveIndex = () => {
    const audio = player?.audio
    if (!audio) return -1
    const current = audio.currentSrc || audio.src
    return local.tracks.findIndex(track => new URL(track.src, document.baseURI).href === current)
  }

  const handlePlay = () => {
    local.onPlay?.()
    local.onPlayingChange?.(true)
  }
  const handlePause = () => {
    local.onPause?.()
    local.onPlayingChange?.(false)
  }
  const handleEnded = () => local.onEnded?.()

  /** 时长：媒体尚未就绪时 duration 是 NaN / Duration; it is NaN before the media is ready */
  const durationOf = (audio: HTMLAudioElement) =>
    Number.isFinite(audio.duration) ? audio.duration : 0

  const handleTimeUpdate = (event: Event) => {
    const audio = event.currentTarget as HTMLAudioElement
    local.onTimeUpdate?.({ currentTime: audio.currentTime, duration: durationOf(audio) })
  }

  const handleDurationChange = (event: Event) => {
    local.onDurationChange?.(durationOf(event.currentTarget as HTMLAudioElement))
  }

  const handleLoadedMetadata = () => {
    const index = resolveIndex()
    if (index < 0 || index === currentIndex) return
    currentIndex = index
    const track = local.tracks[index]
    if (track) local.onTrackChange?.(index, track)
  }

  /** 对外控制器：封装 audio 的播放控制，业务不再依赖内部实现 / Public controller wrapping audio playback so consumers stop depending on internals */
  const toController = (instance: AudioPlayerInstance): AudioPlayerController => ({
    play: () => {
      // 自动播放策略会 reject，忽略即可 / Autoplay policies reject; the rejection is ignored
      void instance.audio.play().catch(() => {})
    },
    pause: () => instance.audio.pause(),
    seek: time => {
      const audio = instance.audio
      // 时长未知时只做下界裁剪，避免把负值写进 currentTime
      // With an unknown duration only the lower bound is clamped, so a negative value never reaches currentTime
      const max = Number.isFinite(audio.duration) ? audio.duration : Number.POSITIVE_INFINITY
      audio.currentTime = Math.min(Math.max(0, time), max)
    },
    instance,
  })

  const bindEvents = (instance: AudioPlayerInstance) => {
    on(instance.audio, 'play', handlePlay)
    on(instance.audio, 'pause', handlePause)
    on(instance.audio, 'ended', handleEnded)
    on(instance.audio, 'timeupdate', handleTimeUpdate)
    on(instance.audio, 'durationchange', handleDurationChange)
    on(instance.audio, 'loadedmetadata', handleLoadedMetadata)
  }

  const unbindEvents = (instance: AudioPlayerInstance) => {
    off(instance.audio, 'play', handlePlay)
    off(instance.audio, 'pause', handlePause)
    off(instance.audio, 'ended', handleEnded)
    off(instance.audio, 'timeupdate', handleTimeUpdate)
    off(instance.audio, 'durationchange', handleDurationChange)
    off(instance.audio, 'loadedmetadata', handleLoadedMetadata)
  }

  const create = () => {
    if (!hostEl) return
    const instance = createAudioPlayer(hostEl, {
      tracks: local.tracks,
      lrc: local.lrc,
      // 厂商直接用 options.volume 赋值 audio.volume，undefined 会抛非有限数错误
      // The vendor assigns audio.volume from options.volume directly, so undefined throws a non-finite error
      volume: local.volume ?? 0.7,
      autoplay: local.autoplay,
      mode: local.mode,
    })
    player = instance ?? undefined
    if (!player) return
    signature = currentSignature()
    currentIndex = -1
    bindEvents(player)
    local.onReady?.(player)
    local.controllerRef?.(toController(player))
  }

  const destroy = () => {
    if (!player) return
    unbindEvents(player)
    player.destroy()
    player = undefined
    currentIndex = -1
    local.controllerRef?.(null)
  }

  onMount(create)

  createEffect(() => {
    const next = currentSignature()
    if (!player) return
    if (next !== signature) {
      destroy()
      create()
    }
  })

  createEffect(() => {
    if (player && local.volume !== undefined) {
      player.audio.volume = Math.min(1, Math.max(0, local.volume))
    }
  })

  createEffect(() => {
    if (player && local.mode) player.setMode(local.mode)
  })

  onCleanup(destroy)

  return (
    <div
      class={cn('ew-audio-player-host', local.class)}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
