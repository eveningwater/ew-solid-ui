import { For, Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface DescriptionItem {
  key?: string
  label: JSX.Element | string
  value?: JSX.Element | string
  /** 跨列数，默认 1 / Number of spanned columns, defaults to 1 */
  span?: number
}

export interface DescriptionsProps {
  items: DescriptionItem[]
  /** 每行列数，默认 3 / Columns per row, defaults to 3 */
  column?: number
  bordered?: boolean
  size?: 'sm' | 'md'
  title?: JSX.Element | string
  extra?: JSX.Element
  class?: string
}

/** 描述列表：grid 布局，支持跨列、边框表格形态与标题区 / Description list: grid layout supporting column spans, a bordered table look and a header area */
export function Descriptions(props: DescriptionsProps) {
  const [local] = splitProps(props, ['items', 'column', 'bordered', 'size', 'title', 'extra', 'class'])

  return (
    <div
      class={cn(
        'ew-descriptions',
        local.bordered && 'ew-descriptions--bordered',
        local.size === 'sm' && 'ew-descriptions--sm',
        local.class,
      )}
    >
      <Show when={local.title || local.extra}>
        <div class="ew-descriptions__header">
          <div class="ew-descriptions__title">{local.title}</div>
          <Show when={local.extra}>
            <div class="ew-descriptions__extra">{local.extra}</div>
          </Show>
        </div>
      </Show>
      <div
        class="ew-descriptions__grid"
        style={{ 'grid-template-columns': `repeat(${local.column ?? 3}, minmax(0, 1fr))` }}
      >
        <For each={local.items}>
          {item => (
            <div class="ew-descriptions__item" style={{ 'grid-column': `span ${item.span ?? 1}` }}>
              <div class="ew-descriptions__label">{item.label}</div>
              <div class="ew-descriptions__value">{item.value}</div>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
