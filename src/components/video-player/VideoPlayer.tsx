import { createEffect, onCleanup, onMount, splitProps } from 'solid-js'
import {
  createPlayer,
  type PlayerControl,
  type PlayerInstance,
  type PlayerQuality,
} from 'ew-video-player-pro'
import { cn } from '../../utils/cn'

export interface VideoPlayerProps {
  src: string
  poster?: string
  autoplay?: boolean
  volume?: number
  fitMode?: 'cover' | 'contain'
  qualities?: PlayerQuality[]
  /** 业务扩展按钮，变化时增量同步而不重建播放器 / Business extension buttons; changes are synced incrementally without recreating the player */
  customControls?: PlayerControl[]
  protected?: boolean
  fetchAsBlob?: boolean
  /** fetchAsBlob 时的 Blob MIME 类型，默认 video/mp4 / Blob MIME type used with fetchAsBlob, defaults to video/mp4 */
  blobVideoType?: string
  seekStep?: number
  seekStepLarge?: number
  theme?: string
  class?: string
  onReady?: (player: PlayerInstance) => void
  onPlay?: () => void
  onPause?: () => void
  onTimeUpdate?: (currentTime: number, duration: number) => void
  onEnded?: () => void
  onError?: (error: Error) => void
}

/**
 * 视频播放器：宿主容器 + ew-video-player-pro 实例。
 * Video player: a host container plus an ew-video-player-pro instance.
 * 厂商没有选项 setter，除 customControls 外的配置变化都销毁重建；
 * The vendor exposes no option setters, so any config change other than customControls destroys and recreates the player.
 * HLS 分包由厂商按需动态加载，不进入首屏包体。
 * HLS chunks are loaded on demand by the vendor and stay out of the initial bundle.
 */
export function VideoPlayer(props: VideoPlayerProps) {
  const [local] = splitProps(props, [
    'src',
    'poster',
    'autoplay',
    'volume',
    'fitMode',
    'qualities',
    'customControls',
    'protected',
    'fetchAsBlob',
    'blobVideoType',
    'seekStep',
    'seekStepLarge',
    'theme',
    'class',
    'onReady',
    'onPlay',
    'onPause',
    'onTimeUpdate',
    'onEnded',
    'onError',
  ])

  let hostEl: HTMLDivElement | undefined
  let player: PlayerInstance | undefined
  let signature = ''
  const controls = new Map<string, PlayerControl>()

  const currentSignature = () =>
    JSON.stringify([
      local.src,
      local.autoplay ?? false,
      local.volume ?? 0.7,
      local.fitMode ?? 'cover',
      local.qualities ?? null,
      local.protected ?? false,
      local.fetchAsBlob ?? false,
      local.blobVideoType ?? 'video/mp4',
      local.seekStep ?? 5,
      local.seekStepLarge ?? 15,
      local.theme ?? 'blue',
    ])

  const handlePlay = () => local.onPlay?.()
  const handlePause = () => local.onPause?.()
  const handleTimeUpdate = (event: Event) => {
    const video = event.currentTarget as HTMLVideoElement
    local.onTimeUpdate?.(video.currentTime, Number.isFinite(video.duration) ? video.duration : 0)
  }
  const handleEnded = () => local.onEnded?.()
  const handleError = () => {
    local.onError?.(player?.video.error?.message ? new Error(player.video.error.message) : new Error('视频加载失败'))
  }

  const bindEvents = (instance: PlayerInstance) => {
    instance.video.addEventListener('play', handlePlay)
    instance.video.addEventListener('pause', handlePause)
    instance.video.addEventListener('timeupdate', handleTimeUpdate)
    instance.video.addEventListener('ended', handleEnded)
    instance.video.addEventListener('error', handleError)
  }

  const unbindEvents = (instance: PlayerInstance) => {
    instance.video.removeEventListener('play', handlePlay)
    instance.video.removeEventListener('pause', handlePause)
    instance.video.removeEventListener('timeupdate', handleTimeUpdate)
    instance.video.removeEventListener('ended', handleEnded)
    instance.video.removeEventListener('error', handleError)
  }

  const create = () => {
    if (!hostEl) return
    const instance = createPlayer(hostEl, {
      src: local.src,
      autoplay: local.autoplay,
      // 显式兜底，避免厂商把 undefined 写进 video.volume / Explicit fallback so the vendor never writes undefined into video.volume
      volume: local.volume ?? 0.7,
      fitMode: local.fitMode,
      qualities: local.qualities,
      customControls: [...controls.values()],
      protected: local.protected,
      fetchAsBlob: local.fetchAsBlob,
      blobVideoType: local.blobVideoType,
      seekStep: local.seekStep,
      seekStepLarge: local.seekStepLarge,
      theme: local.theme,
    })
    if (!instance) return
    player = instance
    signature = currentSignature()
    if (local.poster) instance.video.poster = local.poster
    bindEvents(instance)
    local.onReady?.(instance)
  }

  const destroy = () => {
    if (!player) return
    unbindEvents(player)
    player.destroy()
    player = undefined
  }

  /** customControls 增删改走厂商实例方法，避免重建打断播放 / Adds, updates and removals of customControls go through the vendor instance methods so playback is not interrupted by a rebuild */
  const syncControls = (nextList: PlayerControl[]) => {
    const next = new Map(nextList.map(control => [control.id, control]))
    for (const id of [...controls.keys()]) {
      if (next.has(id)) continue
      player?.removeControl(id)
      controls.delete(id)
    }
    for (const [id, control] of next) {
      const prev = controls.get(id)
      if (!prev) {
        player?.addControl(control)
      } else if (prev !== control) {
        player?.updateControl(id, {
          title: control.title,
          icon: control.icon,
          label: control.label,
          active: control.active,
          visible: control.visible,
          onClick: control.onClick,
        })
      }
      controls.set(id, control)
    }
  }

  onMount(() => {
    for (const control of local.customControls ?? []) controls.set(control.id, control)
    create()
  })

  createEffect(() => {
    const next = currentSignature()
    if (!player) return
    if (next !== signature) {
      destroy()
      create()
      return
    }
    const poster = local.poster ?? ''
    if (player.video.poster !== poster) player.video.poster = poster
  })

  createEffect(() => {
    const list = local.customControls ?? []
    if (!player) return
    syncControls(list)
  })

  onCleanup(destroy)

  return (
    <div
      class={cn('ew-video-player-host', local.class)}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
