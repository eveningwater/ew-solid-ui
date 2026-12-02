import { createEffect, onCleanup, onMount, splitProps } from 'solid-js'
import {
  createAudioPlayer,
  type AudioPlayerInstance,
  type AudioTrack,
  type PlayMode,
} from 'ew-audio-player'
import { cn } from '../../utils/cn'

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

  const handlePlay = () => local.onPlay?.()
  const handlePause = () => local.onPause?.()
  const handleEnded = () => local.onEnded?.()
  const handleLoadedMetadata = () => {
    const index = resolveIndex()
    if (index < 0 || index === currentIndex) return
    currentIndex = index
    const track = local.tracks[index]
    if (track) local.onTrackChange?.(index, track)
  }

  const bindEvents = (instance: AudioPlayerInstance) => {
    instance.audio.addEventListener('play', handlePlay)
    instance.audio.addEventListener('pause', handlePause)
    instance.audio.addEventListener('ended', handleEnded)
    instance.audio.addEventListener('loadedmetadata', handleLoadedMetadata)
  }

  const unbindEvents = (instance: AudioPlayerInstance) => {
    instance.audio.removeEventListener('play', handlePlay)
    instance.audio.removeEventListener('pause', handlePause)
    instance.audio.removeEventListener('ended', handleEnded)
    instance.audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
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
  }

  const destroy = () => {
    if (!player) return
    unbindEvents(player)
    player.destroy()
    player = undefined
    currentIndex = -1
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
