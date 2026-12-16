import { splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export type GridSpan = number | { span?: number; offset?: number }
export type GridAlign = 'top' | 'middle' | 'bottom'
export type GridJustify = 'start' | 'center' | 'end' | 'space-between' | 'space-around'

export interface RowProps {
  /** 栅格间距：[水平, 垂直] / Gutter: [horizontal, vertical] */
  gutter?: number | [number, number]
  /**
   * 直通 CSS Grid 模板，例如 `repeat(auto-fit, minmax(230px, 1fr))`。
   * 传入后 Row 变成 grid 容器、间距由 templateGap 控制，子元素直接放内容，
   * 不再使用 Col 的百分比宽度；两者不要混用。
   * Pass-through CSS Grid template, e.g. `repeat(auto-fit, minmax(230px, 1fr))`.
   * Once set, Row becomes a grid container whose spacing comes from templateGap, children
   * are plain elements and Col percentage widths no longer apply; do not mix the two.
   */
  templateColumns?: string
  /** 直通模式的间距，数字按 px 处理 / Spacing in pass-through mode, numbers as px */
  templateGap?: number | string
  align?: GridAlign
  justify?: GridJustify
  /** 是否换行，默认 true / Whether to wrap; defaults to true */
  wrap?: boolean
  class?: string
  children?: JSX.Element
}

export interface ColProps {
  /** 0-24 栅格占位，默认 12（共 12 栅格） / 0-24 grid span; defaults to 12 out of 12 columns */
  span?: number
  offset?: number
  xs?: GridSpan
  sm?: GridSpan
  md?: GridSpan
  lg?: GridSpan
  xl?: GridSpan
  class?: string
  children?: JSX.Element
}

const ALIGN: Record<GridAlign, string> = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }
const JUSTIFY: Record<GridJustify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  'space-between': 'space-between',
  'space-around': 'space-around',
}

const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl'] as const

/** 栅格行：12 栅格 + gutter 负边距，断点 640 / 768 / 1024 / 1280 / Grid row: 12 columns plus negative gutter margins, with breakpoints at 640 / 768 / 1024 / 1280 */
export function Row(props: RowProps) {
  const [local] = splitProps(props, [
    'gutter',
    'templateColumns',
    'templateGap',
    'align',
    'justify',
    'wrap',
    'class',
    'children',
  ])

  const style = (): JSX.CSSProperties => {
    const gap = local.templateGap ?? 0
    const [x, y] = Array.isArray(local.gutter) ? local.gutter : [local.gutter ?? 0, 0]

    return {
      '--ew-row-gutter-x': `${x}px`,
      '--ew-row-gutter-y': `${y}px`,
      // 直通模式交给 CSS Grid，栅格的负边距与换行都不再参与
      // Pass-through mode hands layout to CSS Grid, so gutter margins and wrapping are dropped
      ...(local.templateColumns
        ? {
            display: 'grid',
            'grid-template-columns': local.templateColumns,
            gap: isNumber(gap) ? `${gap}px` : gap,
          }
        : {
            'margin-left': `${-x / 2}px`,
            'margin-right': `${-x / 2}px`,
            'margin-top': y ? `${-y / 2}px` : undefined,
            'margin-bottom': y ? `${-y / 2}px` : undefined,
          }),
      'align-items': local.align ? ALIGN[local.align] : undefined,
      'justify-content': local.justify ? JUSTIFY[local.justify] : undefined,
      'flex-wrap': local.templateColumns
        ? undefined
        : local.wrap === false
          ? 'nowrap'
          : 'wrap',
    } as JSX.CSSProperties
  }

  return (
    <div class={cn('ew-row', local.class)} style={style()}>
      {local.children}
    </div>
  )
}

/** 栅格列：断点属性通过 CSS 变量 + data-* 切换，无需 JS 监听 / Grid column: breakpoint props switch via CSS variables and data-* attributes, with no JS listeners */
export function Col(props: ColProps) {
  const [local] = splitProps(props, [
    'span',
    'offset',
    'xs',
    'sm',
    'md',
    'lg',
    'xl',
    'class',
    'children',
  ])

  const style = (): JSX.CSSProperties => {
    const vars: Record<string, string> = {}
    if (local.span !== undefined) vars['--ew-col-span'] = String(local.span)
    if (local.offset !== undefined) vars['--ew-col-offset'] = String(local.offset)

    for (const key of BREAKPOINTS) {
      const value = local[key]
      if (value === undefined) continue
      const span = isNumber(value) ? value : value.span
      const offset = isNumber(value) ? undefined : value.offset
      if (span !== undefined) vars[`--ew-col-${key}-span`] = String(span)
      if (offset !== undefined) vars[`--ew-col-${key}-offset`] = String(offset)
    }

    return vars as JSX.CSSProperties
  }

  return (
    <div
      class={cn('ew-col', local.class)}
      style={style()}
      data-xs={local.xs !== undefined ? '' : undefined}
      data-sm={local.sm !== undefined ? '' : undefined}
      data-md={local.md !== undefined ? '' : undefined}
      data-lg={local.lg !== undefined ? '' : undefined}
      data-xl={local.xl !== undefined ? '' : undefined}
    >
      {local.children}
    </div>
  )
}
