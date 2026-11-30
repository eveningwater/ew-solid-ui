import { Show, splitProps, type JSX } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface EmptyProps {
  /** 描述文案，默认取 locale */
  description?: JSX.Element | string
  /** 自定义插图 */
  image?: JSX.Element
  size?: 'sm' | 'md'
  class?: string
  /** 底部操作区 */
  children?: JSX.Element
}

/** 空状态：默认内置线性插图，支持自定义插图与操作区 */
export function Empty(props: EmptyProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['description', 'image', 'size', 'class', 'children'])

  return (
    <div class={cn('ew-empty', local.size === 'sm' && 'ew-empty--sm', local.class)}>
      <div class="ew-empty__image">
        <Show
          when={local.image}
          fallback={
            <svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
              <rect x="8" y="8" width="48" height="32" rx="4" stroke="currentColor" stroke-width="2" />
              <path d="M8 32l12-10 9 7 9-9 18 14" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
              <circle cx="22" cy="18" r="3" fill="currentColor" opacity="0.5" />
            </svg>
          }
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
