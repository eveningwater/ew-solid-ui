import { For, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface MasonryProps {
  items: JSX.Element[]
  /** 列数，默认 3；窄屏通过 CSS 自动降为 1~2 列 */
  columns?: number
  /** 列间距与卡片间距（px），默认 12 */
  gap?: number
  class?: string
}

/** 瀑布流：CSS 多列布局，卡片 break-inside 避免被拆开 */
export function Masonry(props: MasonryProps) {
  const [local] = splitProps(props, ['items', 'columns', 'gap', 'class'])
  const gap = () => `${local.gap ?? 12}px`

  return (
    <div
      class={cn('ew-masonry', local.class)}
      style={{
        'column-count': String(local.columns ?? 3),
        'column-gap': gap(),
      }}
    >
      <For each={local.items}>
        {item => (
          <div class="ew-masonry__item" style={{ 'margin-bottom': gap() }}>
            {item}
          </div>
        )}
      </For>
    </div>
  )
}
