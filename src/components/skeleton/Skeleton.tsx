import { For, Show, splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export interface SkeletonProps {
  /** 是否展示骨架屏，默认 true / Whether to show the skeleton, defaults to true */
  loading?: boolean
  /** 段落行数，默认 3 / Number of paragraph lines, defaults to 3 */
  rows?: number
  /** 是否展示标题占位，默认 true / Whether to show the title placeholder, defaults to true */
  title?: boolean
  avatar?: boolean
  /** 是否播放微光动画，默认 true / Whether to play the shimmer animation, defaults to true */
  animated?: boolean
  /** 单块形态：渲染任意尺寸的矩形占位，用于图片、二维码等加载层 / Single-block form: an arbitrary sized rectangle for images, QR codes and other loading layers */
  block?: boolean
  width?: string | number
  height?: string | number
  radius?: string
  class?: string
  children?: JSX.Element
}

const toSize = (value?: string | number) =>
  value === undefined ? undefined : isNumber(value) ? `${value}px` : value

/** 骨架屏：标题 / 头像 / 段落占位，loading 为 false 时渲染 children / Skeleton: title, avatar and paragraph placeholders; renders children when loading is false */
export function Skeleton(props: SkeletonProps) {
  const [local] = splitProps(props, [
    'loading',
    'rows',
    'title',
    'avatar',
    'animated',
    'block',
    'width',
    'height',
    'radius',
    'class',
    'children',
  ])
  const loading = () => local.loading !== false
  const rows = () => Math.max(1, local.rows ?? 3)

  // 单块形态：只有一个矩形，尺寸与圆角由入参控制，视觉走共享的微光配方 / Single-block form: one rectangle sized and rounded by props, sharing the shimmer recipe
  if (local.block) {
    return (
      <span
        class={cn(
          'ew-skeleton',
          'ew-skeleton--block',
          local.animated !== false && 'ew-skeleton--animated',
          local.class,
        )}
        style={{
          width: toSize(local.width),
          height: toSize(local.height),
          'border-radius': local.radius,
        }}
        aria-busy="true"
      />
    )
  }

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
