import { createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { bindScroll, createFrameScheduler, resolveElement } from '../../utils/dom'

export interface AffixProps {
  /** 距离滚动容器顶部多少像素时吸顶，默认 0 / Distance from the scroll container top at which the element sticks, defaults to 0 */
  offsetTop?: number
  /** 滚动容器，默认 window / Scroll container, defaults to window */
  target?: string | HTMLElement | (() => HTMLElement | undefined)
  onChange?: (affixed: boolean) => void
  class?: string
  children: JSX.Element
}

/**
 * 固钉：用 position: sticky 钉在最近的滚动容器顶部。
 * sticky 天然跟随滚动容器、保留占位且不需要手算 left/width，
 * 自定义 target 只用于判定吸顶状态（滚动监听与 onChange）。
 * Affix: pins the element to the top of the nearest scroll container via position: sticky.
 * sticky follows the scroll container natively, keeps the original placeholder and needs
 * no manual left/width computation; a custom target is only used to detect the stuck state
 * (scroll listening and onChange).
 */
export function Affix(props: AffixProps) {
  const [local] = splitProps(props, ['offsetTop', 'target', 'onChange', 'class', 'children'])
  const [affixed, setAffixed] = createSignal(false)
  let rootEl: HTMLDivElement | undefined

  const update = () => {
    const el = rootEl
    if (!el) return
    const offset = local.offsetTop ?? 0
    const source = resolveElement(local.target)
    // 自定义容器时，以容器顶部为基准；否则以视口顶部为基准
    // With a custom container the container top is the baseline; otherwise the viewport top is
    const base = source ? source.getBoundingClientRect().top : 0
    const next = el.getBoundingClientRect().top - base <= offset
    if (next === affixed()) return
    setAffixed(next)
    local.onChange?.(next)
  }

  const { schedule, cancel } = createFrameScheduler(update)

  onMount(() => {
    const unbind = bindScroll(local.target, schedule)
    onCleanup(() => {
      unbind()
      cancel()
    })
    update()
  })

  return (
    <div
      ref={el => {
        rootEl = el
      }}
      class={cn('ew-affix', local.class)}
      classList={{ 'ew-affix--fixed': affixed() }}
      style={{ top: `${local.offsetTop ?? 0}px` }}
    >
      {local.children}
    </div>
  )
}
