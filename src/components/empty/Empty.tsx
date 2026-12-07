import { Show, splitProps, type JSX } from 'solid-js'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface EmptyProps {
  /** 描述文案，默认取 locale / Description text; defaults to the locale value */
  description?: JSX.Element | string
  /** 自定义插图 / Custom illustration */
  image?: JSX.Element
  size?: 'sm' | 'md'
  /** 对齐方式，默认居中；start 适合卡片占位 / Alignment, centered by default; start suits placeholder cards */
  align?: 'start' | 'center'
  class?: string
  /** 底部操作区 / Bottom action area */
  children?: JSX.Element
}

/** 空状态：默认内置线性插图，支持自定义插图与操作区 / Empty state: ships a built-in line illustration and supports custom illustrations and actions */
export function Empty(props: EmptyProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['description', 'image', 'size', 'align', 'class', 'children'])

  return (
    <div
      class={cn(
        'ew-empty',
        local.size === 'sm' && 'ew-empty--sm',
        local.align === 'start' && 'ew-empty--start',
        local.class,
      )}
    >
      <div class="ew-empty__image">
        <Show
          when={local.image}
          fallback={<Icon name="empty" size={local.size === 'sm' ? 44 : 64} strokeWidth={1.25} />}
        >
          {local.image}
        </Show>
      </div>
      <div class="ew-empty__description">{local.description ?? t.empty.description}</div>
      <Show when={local.children}>
        <div class="ew-empty__actions">{local.children}</div>
      </Show>
    </div>
  )
}
