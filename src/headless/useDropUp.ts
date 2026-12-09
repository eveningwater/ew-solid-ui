import { createEffect, createSignal } from 'solid-js'
import { getViewportBounds, resolvePlacement } from '@ew-color-picker/utils'

/** 面板与触发器的间距，与 CSS 的偏移保持一致 / Panel gap, kept in sync with the CSS offset */
const PANEL_GAP = 6

/**
 * 面板默认向下展开，下方空间不足时向上翻转；翻转判定复用 @ew-color-picker/utils 的浮层几何计算
 * The panel opens downward and flips up when the space below is short; the flip check reuses
 * the popper geometry from @ew-color-picker/utils
 */
export const useDropUp = (
  open: () => boolean,
  panelSelector: string,
  align: () => 'start' | 'end',
  gap: number = PANEL_GAP,
) => {
  let rootEl: HTMLDivElement | undefined
  const [dropUp, setDropUp] = createSignal(false)

  createEffect(() => {
    if (!open()) {
      setDropUp(false)
      return
    }
    requestAnimationFrame(() => {
      const panel = rootEl?.querySelector<HTMLElement>(panelSelector)
      if (!rootEl || !panel) return
      const placement = resolvePlacement(
        `bottom-${align()}`,
        rootEl.getBoundingClientRect(),
        { width: panel.offsetWidth, height: panel.offsetHeight },
        getViewportBounds(),
        [`top-${align()}`],
        gap,
      )
      setDropUp(placement.startsWith('top'))
    })
  })

  return {
    setRootEl: (el: HTMLDivElement) => {
      rootEl = el
    },
    dropUp,
  }
}