import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, isFunction } from '@ew-color-picker/utils'

export interface ElementSizeOptions {
  /** 是否追踪设备像素比，默认 true / Track device pixel ratio, defaults to true */
  dpr?: boolean
}

export interface ElementSizeReturn {
  /** 元素内容宽度（px）/ Current element width in px */
  width: Accessor<number>
  /** 元素内容高度（px）/ Current element height in px */
  height: Accessor<number>
  /** 设备像素比，options.dpr 为 false 时恒为 1 / Device pixel ratio, always 1 when options.dpr is false */
  dpr: Accessor<number>
  /** 未传 target 时用它绑定元素 / Bind the internal element when target is omitted */
  ref: (element: HTMLElement | undefined) => void
}

/**
 * 监听元素尺寸：优先 ResizeObserver，缺失时退回 window resize。
 * 未传 target 时通过 ref 绑定；target 传函数时随访问器重新绑定。
 * Observe element size with ResizeObserver, falling back to window resize. When target is
 * omitted the element comes from ref; a function target rebinds reactively.
 */
export function createElementSize(
  target?: HTMLElement | (() => HTMLElement | undefined),
  options: ElementSizeOptions = {},
): ElementSizeReturn {
  const [width, setWidth] = createSignal(0)
  const [height, setHeight] = createSignal(0)
  const [dpr, setDpr] = createSignal(1)
  const [inner, setInner] = createSignal<HTMLElement | undefined>(undefined)

  const resolveTarget = () => (isFunction(target) ? target() : target) ?? inner()

  const measure = () => {
    const element = resolveTarget()
    if (!element) {
      setWidth(0)
      setHeight(0)
      return
    }
    const rect = element.getBoundingClientRect()
    setWidth(rect.width)
    setHeight(rect.height)
  }

  // dpr 读取放在调用时，保证 SSR 与测试环境都不会触碰 window / Read dpr at call time so SSR never touches window
  const readDpr = () => (options.dpr === false || !canUseDOM() ? 1 : window.devicePixelRatio || 1)

  createEffect(() => {
    if (!canUseDOM()) return
    const element = resolveTarget()
    measure()
    if (!element) return
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(element)
      onCleanup(() => observer.disconnect())
      return
    }
    window.addEventListener('resize', measure)
    onCleanup(() => window.removeEventListener('resize', measure))
  })

  createEffect(() => {
    if (!canUseDOM()) return
    setDpr(readDpr())
    if (options.dpr === false) return
    const update = () => setDpr(readDpr())
    // 窗口拖到不同像素比的屏幕时需要重新读取 / Re-read after moving the window to another screen
    window.addEventListener('resize', update)
    onCleanup(() => window.removeEventListener('resize', update))
  })

  return {
    width,
    height,
    dpr,
    ref: element => setInner(element),
  }
}