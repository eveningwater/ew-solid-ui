import { For, Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export type TimelineColor = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export interface TimelineItem {
  key?: string
  title?: JSX.Element | string
  content?: JSX.Element | string
  time?: string
  color?: TimelineColor
  icon?: JSX.Element
}

export interface TimelineProps {
  items: TimelineItem[]
  /** left：时间在内容上方；alternate：左右交替 / left: time sits above the content; alternate: sides alternate */
  mode?: 'left' | 'alternate'
  class?: string
}

/** 时间轴：左侧节点 + 内容，支持语义色、图标与交替布局 / Timeline: axis node plus content, supporting semantic colors, icons and alternating layout */
export function Timeline(props: TimelineProps) {
  const [local] = splitProps(props, ['items', 'mode', 'class'])

  return (
    <ol
      class={cn('ew-timeline', local.mode === 'alternate' && 'ew-timeline--alternate', local.class)}
    >
      <For each={local.items}>
        {item => (
          <li class="ew-timeline__item">
            <div class="ew-timeline__axis">
              <span
                class={cn(
                  'ew-timeline__dot',
                  item.color && item.color !== 'default' && `ew-timeline__dot--${item.color}`,
                )}
              >
                {item.icon}
              </span>
            </div>
            <div class="ew-timeline__content">
              <Show when={item.time}>
                <div class="ew-timeline__time">{item.time}</div>
              </Show>
              <Show when={item.title}>
                <div class="ew-timeline__title">{item.title}</div>
              </Show>
              <Show when={item.content}>
                <div class="ew-timeline__body">{item.content}</div>
              </Show>
            </div>
          </li>
        )}
      </For>
    </ol>
  )
}
