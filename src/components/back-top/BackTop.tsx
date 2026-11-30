import { Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { FloatButton } from '../float-button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface BackTopProps {
  /** 滚动超过该距离后显示，默认 400 */
  visibilityHeight?: number
  bottom?: number
  offset?: number
  /** 平滑滚动，默认 true；同时尊重系统的减少动效设置 */
  smooth?: boolean
  /** 滚动容器，默认 window */
  target?: HTMLElement | (() => HTMLElement | undefined)
  onClick?: () => void
  class?: string
  children?: JSX.Element
}

const resolveTarget = (target: BackTopProps['target']) => {
  if (typeof target === 'function') return target()
  return target
}

/** 回到顶部：复用 FloatButton，滚动超过阈值后出现 */
export function BackTop(props: BackTopProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'visibilityHeight',
    'bottom',
    'offset',
    'smooth',
    'target',
    'onClick',
    'class',
    'children',
  ])
  const [visible, setVisible] = createSignal(false)

  const currentTop = () => {
    const el = resolveTarget(local.target)
    if (el) return el.scrollTop
    return typeof window === 'undefined' ? 0 : window.scrollY
  }

  const update = () => setVisible(currentTop() > (local.visibilityHeight ?? 400))

  onMount(() => {
    const source: HTMLElement | Window = resolveTarget(local.target) ?? window
    source.addEventListener('scroll', update, { passive: true })
    onCleanup(() => source.removeEventListener('scroll', update))
    update()
  })

  const back = () => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const behavior: ScrollBehavior = local.smooth === false || reduce ? 'auto' : 'smooth'
    const el = resolveTarget(local.target)
    if (el) el.scrollTo({ top: 0, behavior })
    else window.scrollTo({ top: 0, behavior })
    local.onClick?.()
  }

  return (
    <Show when={visible()}>
      <FloatButton
        type="primary"
        bottom={local.bottom}
        offset={local.offset}
        description={t.backTop.label}
        onClick={back}
        class={cn('ew-back-top', local.class)}
      >
        {local.children ?? <Icon name="arrow-up" />}
      </FloatButton>
    </Show>
  )
}
