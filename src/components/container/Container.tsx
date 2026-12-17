import { splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'

export type ContainerSize = 'sm' | 'md' | 'lg' | 'full' | 'none'
export type ContainerTag = 'div' | 'section' | 'article' | 'header' | 'footer' | 'aside' | 'nav'

export interface ContainerProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * 预设内容宽度：sm 720 / md 960 / lg 1180 / full 撑满，
   * 默认 lg；与 maxWidth 同时传时以 maxWidth 为准。
   * none 是纯语义壳：不限最大宽度、不加左右内边距，只保留渲染标签，
   * 用于卡片内部换成语义标签的场景
   * Preset content widths: sm 720 / md 960 / lg 1180 / full stretches; defaults to lg.
   * maxWidth wins when both are set. none is a bare semantic shell: no max width and no
   * horizontal padding, keeping only the rendered tag, which suits semantic tags inside cards.
   */
  size?: ContainerSize
  /** 内容最大宽度，数字按 px 处理；默认 1180 / Maximum content width, numbers as px; defaults to 1180 */
  maxWidth?: number | string
  /** 左右内边距，数字按 px 处理；默认 16 / Horizontal padding, numbers as px; defaults to 16 */
  padding?: number | string
  /** 渲染标签，默认 div；页面级 main 仍由 LayoutContent 提供 / Rendered tag, div by default; the page-level main stays with LayoutContent */
  as?: ContainerTag
  children?: JSX.Element
}

const SIZE: Record<ContainerSize, string> = {
  sm: '720px',
  md: '960px',
  lg: '1180px',
  full: '100%',
  none: '100%',
}

const toCss = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/**
 * 内容容器：只负责「最大宽度 + 左右内边距 + 水平居中」，
 * 与 `width: min(1180px, 100% - 32px)` 等价，可任意嵌套复用。
 * Content container: only handles max width, horizontal padding and centring, equivalent to
 * `width: min(1180px, 100% - 32px)` and safe to nest.
 */
export function Container(props: ContainerProps) {
  const [local, rest] = splitProps(props, [
    'size',
    'maxWidth',
    'padding',
    'as',
    'class',
    'style',
    'children',
  ])

  /** none 是纯语义壳，默认内边距也要归零 / none is a bare semantic shell, so the default padding drops to zero too */
  const paddingDefault = () => (local.size === 'none' ? '0px' : '16px')

  const style = () =>
    mergeStyle(
      {
        '--ew-container-max-width':
          local.maxWidth === undefined ? SIZE[local.size ?? 'lg'] : toCss(local.maxWidth),
        '--ew-container-padding':
          local.padding === undefined ? paddingDefault() : toCss(local.padding),
      } as JSX.CSSProperties,
      local.style,
    )

  return (
    <Dynamic
      {...rest}
      component={local.as ?? 'div'}
      class={cn('ew-container', local.size && `ew-container--${local.size}`, local.class)}
      style={style()}
    >
      {local.children}
    </Dynamic>
  )
}