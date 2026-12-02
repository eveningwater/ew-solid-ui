import { splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export type GridSpan = number | { span?: number; offset?: number }
export type GridAlign = 'top' | 'middle' | 'bottom'
export type GridJustify = 'start' | 'center' | 'end' | 'space-between' | 'space-around'

export interface RowProps {
  /** 栅格间距：[水平, 垂直] / Gutter: [horizontal, vertical] */
  gutter?: number | [number, number]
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
  const [local] = splitProps(props, ['gutter', 'align', 'justify', 'wrap', 'class', 'children'])

  const style = (): JSX.CSSProperties => {
    const gutter = local.gutter ?? 0
    const [x, y] = Array.isArray(gutter) ? gutter : [gutter, 0]
    return {
      '--ew-row-gutter-x': `${x}px`,
      '--ew-row-gutter-y': `${y}px`,
      'margin-left': `${-x / 2}px`,
      'margin-right': `${-x / 2}px`,
      'margin-top': y ? `${-y / 2}px` : undefined,
      'margin-bottom': y ? `${-y / 2}px` : undefined,
      'align-items': local.align ? ALIGN[local.align] : undefined,
      'justify-content': local.justify ? JUSTIFY[local.justify] : undefined,
      'flex-wrap': local.wrap === false ? 'nowrap' : 'wrap',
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
