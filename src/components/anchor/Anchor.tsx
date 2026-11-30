import { For, Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface AnchorItem {
  key: string
  title: JSX.Element | string
  /** 目标锚点，例如 '#usage' */
  href: string
  children?: AnchorItem[]
}

export interface AnchorProps {
  items: AnchorItem[]
  /** 滚动容器，默认 window */
  target?: HTMLElement | (() => HTMLElement | undefined)
  /** 高亮判定的顶部偏移 */
  offsetTop?: number
  onChange?: (activeKey: string) => void
  class?: string
}

const resolveTarget = (target: AnchorProps['target']) => {
  if (typeof target === 'function') return target()
  return target
}

const idOf = (href: string) => href.replace(/^#/, '')

/** 锚点导航：hover 只做视觉反馈，滚动位置决定高亮 */
export function Anchor(props: AnchorProps) {
  const [local] = splitProps(props, ['items', 'target', 'offsetTop', 'onChange', 'class'])
  const [active, setActive] = createSignal(local.items[0]?.key ?? '')
  let frame = 0

  const flat = () => local.items.flatMap(item => [item, ...(item.children ?? [])])

  const update = () => {
    const offset = local.offsetTop ?? 0
    const container = resolveTarget(local.target)
    const containerTop = container?.getBoundingClientRect().top ?? 0
    let current = flat()[0]?.key ?? ''
    for (const item of flat()) {
      const el = typeof document === 'undefined' ? null : document.getElementById(idOf(item.href))
      if (!el) continue
      const top = container ? el.getBoundingClientRect().top - containerTop : el.getBoundingClientRect().top
      if (top - offset <= 1) current = item.key
      else break
    }
    if (current && current !== active()) {
      setActive(current)
      local.onChange?.(current)
    }
  }

  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      update()
    })
  }

  onMount(() => {
    const source: HTMLElement | Window = resolveTarget(local.target) ?? window
    source.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    onCleanup(() => {
      source.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    })
    update()
  })

  const jump = (event: MouseEvent, item: AnchorItem) => {
    if (typeof document === 'undefined') return
    const el = document.getElementById(idOf(item.href))
    if (!el) return
    event.preventDefault()
    const offset = local.offsetTop ?? 0
    const container = resolveTarget(local.target)
    if (container) {
      const top = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - offset
      container.scrollTo({ top, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' })
    }
  }

  const renderItem = (item: AnchorItem) => (
    <li class="ew-anchor__item">
      <a
        href={item.href}
        class="ew-anchor__link"
        classList={{ 'ew-anchor__link--active': item.key === active() }}
        onClick={event => jump(event, item)}
      >
        {item.title}
      </a>
      <Show when={item.children}>
        <ul class="ew-anchor__list ew-anchor__list--nested">
          <For each={item.children}>{child => renderItem(child)}</For>
        </ul>
      </Show>
    </li>
  )

  return (
    <nav class={cn('ew-anchor', local.class)}>
      <ul class="ew-anchor__list">
        <For each={local.items}>{item => renderItem(item)}</For>
      </ul>
    </nav>
  )
}
