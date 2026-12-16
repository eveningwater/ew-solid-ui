import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, off, on } from '@ew-color-picker/utils'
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
  /**
   * 进入全屏，可临时指定元素；目标元素缺失（未挂载 / 已卸载）时返回 rejected Promise，
   * 错误带 `code: 'no-target'`
   * Enter fullscreen, optionally with an element; a missing target (not mounted or already
   * unmounted) rejects with `code: 'no-target'`.
   */
  enter: (element?: HTMLElement) => Promise<void>
  /** 退出全屏 / Exit fullscreen */
  exit: () => Promise<void>
  /** 切换全屏 / Toggle fullscreen */
  toggle: (element?: HTMLElement) => Promise<void>
}

/** 目标缺失时的错误码 / Error code for a missing target */
export type FullscreenErrorCode = 'no-target'

/** 目标元素不可用时构造错误，便于业务按 code 判断 / Builds the error for an unusable target so consumers can branch on code */
const noTargetError = () => {
  const error = new Error('[ew-solid-ui] createFullscreen: fullscreen target is not available.') as Error & {
    code: FullscreenErrorCode
  }
  error.code = 'no-target'
  return error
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

  /**
   * 未传 target 时才回落到 documentElement；显式传了 target（元素 / 选择器 / getter）
   * 却取不到元素时不静默回退，交给 enter 报 no-target
   * Only fall back to documentElement when no target was given; an explicit target (element,
   * selector or getter) that resolves to nothing must not silently fall back, and enter
   * reports no-target instead.
   */
  const defaultElement = () =>
    target === undefined
      ? canUseDOM()
        ? document.documentElement
        : undefined
      : resolveElement(target)

  const enter = async (element?: HTMLElement) => {
    if (!canUseDOM()) throw noTargetError()
    const el = (element ?? defaultElement()) as FullscreenElement | undefined
    // 目标缺失或已从文档中移除都显式失败：业务能立刻发现 ref 还没挂载或被卸载
    // A missing target, or one already detached from the document, fails explicitly so consumers notice
    // an unmounted ref right away
    if (!el || !el.isConnected) throw noTargetError()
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
    on(document, 'fullscreenchange', sync)
    on(document, 'webkitfullscreenchange', sync)
    // iPhone 视频全屏事件不触发 fullscreenchange，单独监听 / iPhone video fullscreen does not fire fullscreenchange
    const video = defaultElement() as FullscreenElement | undefined
    const onVideoBegin = () => setVideoFullscreen(true)
    const onVideoEnd = () => setVideoFullscreen(false)
    on(video, 'webkitbeginfullscreen', onVideoBegin)
    on(video, 'webkitendfullscreen', onVideoEnd)
    onCleanup(() => {
      off(document, 'fullscreenchange', sync)
      off(document, 'webkitfullscreenchange', sync)
      off(video, 'webkitbeginfullscreen', onVideoBegin)
      off(video, 'webkitendfullscreen', onVideoEnd)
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