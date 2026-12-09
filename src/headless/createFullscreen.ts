import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM } from '@ew-color-picker/utils'
import { resolveElement } from '../utils/dom'

export interface FullscreenOptions {
  /**
   * 全屏状态变化回调（含用户按 Esc、系统手势退出，以及 iPhone 视频全屏）。
   * Fired whenever the fullscreen state changes, including Esc, system gestures and iPhone video fullscreen.
   */
  onChange?: (isFullscreen: boolean) => void
}

export interface FullscreenReturn {
  /** 当前环境是否支持全屏 / Whether fullscreen is available */
  isSupported: Accessor<boolean>
  /** 是否处于全屏 / Whether the document is currently fullscreen */
  isFullscreen: Accessor<boolean>
  /** 进入全屏，可临时指定元素 / Enter fullscreen, optionally with an element */
  enter: (element?: HTMLElement) => Promise<void>
  /** 退出全屏 / Exit fullscreen */
  exit: () => Promise<void>
  /** 切换全屏 / Toggle fullscreen */
  toggle: (element?: HTMLElement) => Promise<void>
}

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null
  webkitFullscreenEnabled?: boolean
  webkitExitFullscreen?: () => Promise<void> | void
}

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void
  webkitEnterFullscreen?: () => void
  webkitExitFullscreen?: () => void
}

/**
 * 全屏能力（含 webkit 前缀与 iOS video 兜底）：默认作用于 documentElement，
 * 通过 fullscreenchange 同步状态，卸载时移除监听。
 * Fullscreen helper with webkit prefixes and an iOS video fallback: defaults to
 * documentElement, keeps state via fullscreenchange and removes every listener on cleanup.
 */
export function createFullscreen(
  target?: string | HTMLElement | (() => HTMLElement | undefined),
  options: FullscreenOptions = {},
): FullscreenReturn {
  const [isFullscreen, setFullscreen] = createSignal(false)
  // iPhone Safari 的原生视频全屏不进入 document.fullscreenElement，需要单独记录
  // Native video fullscreen on iPhone Safari never enters document.fullscreenElement, so track it separately
  const [videoFullscreen, setVideoFullscreen] = createSignal(false)
  let lastFullscreen = false

  const currentElement = () => {
    if (!canUseDOM()) return null
    const doc = document as FullscreenDocument
    return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null
  }

  const sync = () => setFullscreen(Boolean(currentElement()))

  const isSupported = () => {
    if (!canUseDOM()) return false
    const doc = document as FullscreenDocument
    if (doc.fullscreenEnabled || doc.webkitFullscreenEnabled) return true
    // 非 Fullscreen API 环境（iPhone）下仍可对 video 使用原生全屏
    // Without the Fullscreen API (iPhone) a video can still use native fullscreen
    const el = defaultElement() as FullscreenElement | undefined
    return typeof el?.webkitEnterFullscreen === 'function'
  }

  const defaultElement = () => resolveElement(target) ?? (canUseDOM() ? document.documentElement : undefined)

  const enter = async (element?: HTMLElement) => {
    if (!canUseDOM()) return
    const el = (element ?? defaultElement()) as FullscreenElement | undefined
    if (!el) return
    const request = el.requestFullscreen ?? el.webkitRequestFullscreen
    if (request) {
      try {
        await request.call(el)
      } catch {
        // 无用户手势等场景下浏览器会拒绝，静默保持原状态
        // Browsers reject without a user gesture; stay silent and keep the current state
      }
      sync()
      return
    }
    // iPhone 上只有 video 元素支持原生全屏 / On iPhone only video elements can go fullscreen natively
    if (typeof el.webkitEnterFullscreen === 'function') {
      try {
        el.webkitEnterFullscreen()
        setVideoFullscreen(true)
      } catch {
        // 忽略不支持或调用失败 / Ignore unsupported or failed calls
      }
    }
  }

  const exit = async () => {
    if (!canUseDOM()) return
    const doc = document as FullscreenDocument
    const close = doc.exitFullscreen ?? doc.webkitExitFullscreen
    if (close) {
      try {
        await close.call(doc)
      } catch {
        // 已在非全屏状态时退出会失败，忽略即可 / Exiting when not fullscreen rejects; ignore it
      }
      sync()
      return
    }
    if (!videoFullscreen()) return
    const video = defaultElement() as FullscreenElement | undefined
    try {
      video?.webkitExitFullscreen?.()
    } catch {
      // 忽略退出失败 / Ignore exit failures
    }
    setVideoFullscreen(false)
  }

  const toggle = async (element?: HTMLElement) =>
    isFullscreen() ? exit() : enter(element)

  createEffect(() => {
    if (!canUseDOM()) return
    sync()
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    // iPhone 视频全屏事件不触发 fullscreenchange，单独监听 / iPhone video fullscreen does not fire fullscreenchange
    const video = defaultElement() as FullscreenElement | undefined
    const onVideoBegin = () => setVideoFullscreen(true)
    const onVideoEnd = () => setVideoFullscreen(false)
    video?.addEventListener('webkitbeginfullscreen', onVideoBegin)
    video?.addEventListener('webkitendfullscreen', onVideoEnd)
    onCleanup(() => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
      video?.removeEventListener('webkitbeginfullscreen', onVideoBegin)
      video?.removeEventListener('webkitendfullscreen', onVideoEnd)
    })
  })

  // 由信号驱动状态回调：Esc、系统手势与 iPhone 视频全屏都能覆盖
  // Signal-driven change callback covering Esc, system gestures and iPhone video fullscreen
  createEffect(() => {
    const next = isFullscreen() || videoFullscreen()
    if (next === lastFullscreen) return
    lastFullscreen = next
    options.onChange?.(next)
  })

  return {
    isSupported,
    isFullscreen: () => isFullscreen() || videoFullscreen(),
    enter,
    exit,
    toggle,
  }
}