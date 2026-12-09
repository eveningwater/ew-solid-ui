import { canUseDOM, isFunction, resolveElement as resolveVendorElement } from '@ew-color-picker/utils'

// 复用 @ew-color-picker/utils 的调用期判断，SSR / 测试环境移除 window 或 document 后仍能正确返回
// Reuse the call-time check from @ew-color-picker/utils so removing window or document still works
export { canUseDOM }

/** 元素，或返回元素的访问器（Solid 中常用函数形式延迟取 DOM） */
export type ElementTarget = HTMLElement | (() => HTMLElement | null | undefined) | null | undefined

/**
 * 解析元素访问器；未提供或未取到元素时返回 undefined。
 * 上游 resolveElement 只接受元素 / 选择器并返回 null，这里先解访问器再交给它统一归一。
 * Resolve accessors first, then let the upstream resolveElement normalize null / selector input.
 */
export const resolveElement = (target: ElementTarget): HTMLElement | undefined => {
  const el = isFunction(target) ? target() : target
  return resolveVendorElement(el) ?? undefined
}

/** 系统是否开启了「减少动态效果」 */
export const prefersReducedMotion = () =>
  canUseDOM() && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/** 把回调合并到下一帧执行，避免滚动、拖拽等高频事件重复计算 */
export const createFrameScheduler = (callback: () => void) => {
  let frame = 0
  const cancel = () => {
    if (!frame) return
    cancelAnimationFrame(frame)
    frame = 0
  }
  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      callback()
    })
  }
  return { schedule, cancel }
}

export interface BindScrollOptions {
  /** 是否同时监听 window 的 resize，默认 true */
  resize?: boolean
  /** target 不是 window 时是否额外监听 window 滚动，默认 true */
  listenWindow?: boolean
}

/** 绑定滚动（缺省 window）与窗口尺寸变化，返回解绑函数 */
export const bindScroll = (
  target: ElementTarget,
  handler: () => void,
  options: BindScrollOptions = {},
) => {
  const { resize = true, listenWindow = true } = options
  const source: HTMLElement | Window = resolveElement(target) ?? window
  const alsoListenWindow = listenWindow && source !== window
  source.addEventListener('scroll', handler, { passive: true })
  if (alsoListenWindow) window.addEventListener('scroll', handler, { passive: true })
  if (resize) window.addEventListener('resize', handler)
  return () => {
    source.removeEventListener('scroll', handler)
    if (alsoListenWindow) window.removeEventListener('scroll', handler)
    if (resize) window.removeEventListener('resize', handler)
  }
}
