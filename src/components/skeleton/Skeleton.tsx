import { For, Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface SkeletonProps {
  /** 是否展示骨架屏，默认 true */
  loading?: boolean
  /** 段落行数，默认 3 */
  rows?: number
  /** 是否展示标题占位，默认 true */
  title?: boolean
  avatar?: boolean
  /** 是否播放微光动画，默认 true */
  animated?: boolean
  class?: string
  children?: JSX.Element
}

/** 骨架屏：标题 / 头像 / 段落占位，loading 为 false 时渲染 children */
export function Skeleton(props: SkeletonProps) {
  const [local] = splitProps(props, ['loading', 'rows', 'title', 'avatar', 'animated', 'class', 'children'])
  const loading = () => local.loading !== false
  const rows = () => Math.max(1, local.rows ?? 3)

  return (
    <Show when={loading()} fallback={local.children}>
      <div
        class={cn(
          'ew-skeleton',
          local.animated !== false && 'ew-skeleton--animated',
          local.avatar && 'ew-skeleton--with-avatar',
          local.class,
        )}
        aria-busy="true"
      >
        <Show when={local.avatar}>
          <span class="ew-skeleton__avatar ew-skeleton__block" />
        </Show>
        <div class="ew-skeleton__body">
          <Show when={local.title !== false}>
            <span class="ew-skeleton__title ew-skeleton__block" />
          </Show>
          <For each={Array.from({ length: rows() })}>
            {(_, index) => (
              <span
                class="ew-skeleton__line ew-skeleton__block"
                classList={{ 'ew-skeleton__line--last': index() === rows() - 1 }}
              />
            )}
          </For>
        </div>
      </div>
    </Show>
  )
}
