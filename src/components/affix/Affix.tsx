import { createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { bindScroll, createFrameScheduler, resolveElement } from '../../utils/dom'

export interface AffixProps {
  /** 距离滚动容器顶部多少像素时吸顶，默认 0 */
  offsetTop?: number
  /** 滚动容器，默认 window */
  target?: HTMLElement | (() => HTMLElement | undefined)
  onChange?: (affixed: boolean) => void
  class?: string
  children: JSX.Element
}

/**
 * 固钉：用 position: sticky 钉在最近的滚动容器顶部。
 * sticky 天然跟随滚动容器、保留占位且不需要手算 left/width，
 * 自定义 target 只用于判定吸顶状态（滚动监听与 onChange）。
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
