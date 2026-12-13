import { createEffect, createSignal } from 'solid-js'
import { getViewportBounds, resolvePlacement } from '@ew-color-picker/utils'

/** 面板与触发器的间距，与 CSS 的偏移保持一致 / Panel gap, kept in sync with the CSS offset */
const PANEL_GAP = 6

/**
 * 面板默认向下展开，下方空间不足时向上翻转；翻转判定复用 @ew-color-picker/utils 的浮层几何计算。
 * 两个方位都放不下时改选空间更大的一侧，并把可用高度写成 --ew-dropup-max-height，面板据此内部滚动。
 * The panel opens downward and flips up when the space below is short; the flip check reuses
 * the popper geometry from @ew-color-picker/utils. When neither side fits, the roomier side wins
 * and its height is written to --ew-dropup-max-height so the panel scrolls instead of being clipped.
 */
export const useDropUp = (
  open: () => boolean,
  panelSelector: string,
  align: () => 'start' | 'end',
  gap: number = PANEL_GAP,
) => {
  let rootEl: HTMLDivElement | undefined
  const [dropUp, setDropUp] = createSignal(false)
  const [maxHeight, setMaxHeight] = createSignal<number | undefined>()

  createEffect(() => {
    if (!open()) {
      setDropUp(false)
      setMaxHeight(undefined)
      rootEl?.style.removeProperty('--ew-dropup-max-height')
      return
    }
    requestAnimationFrame(() => {
      const panel = rootEl?.querySelector<HTMLElement>(panelSelector)
      if (!rootEl || !panel) return
      const anchor = rootEl.getBoundingClientRect()
      const bounds = getViewportBounds()
      const size = { width: panel.offsetWidth, height: panel.offsetHeight }
      const placement = resolvePlacement(
        `bottom-${align()}`,
        anchor,
        size,
        bounds,
        [`top-${align()}`],
        gap,
      )
      // 两侧可用空间都先扣除间距 / Both sides subtract the gap before comparison
      const spaceBelow = bounds.bottom - anchor.bottom - gap
      const spaceAbove = anchor.top - bounds.top - gap
      const preferred = placement.startsWith('top')
      const fitsPreferred = preferred ? size.height <= spaceAbove : size.height <= spaceBelow
      // 首选方位放得下就沿用；否则选空间更大的一侧 / Keep the preferred side when it fits, otherwise take the roomier one
      const next = fitsPreferred ? preferred : spaceAbove > spaceBelow
      setDropUp(next)
      const available = Math.max(0, next ? spaceAbove : spaceBelow)
      setMaxHeight(available)
      rootEl.style.setProperty('--ew-dropup-max-height', `${available}px`)
    })
  })

  return {
    setRootEl: (el: HTMLDivElement) => {
      rootEl = el
    },
    dropUp,
    /** 当前方位可用的最大高度（已扣除间距） / Available height on the chosen side (gap already subtracted) */
    maxHeight,
  }
}