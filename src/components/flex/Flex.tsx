import { createMemo, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'
import { devWarn } from '../../utils/logger'
import { BREAKPOINT_NAMES, type Breakpoint, type Responsive } from '../../utils/breakpoint'

export type FlexAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch'
export type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
export type FlexDirection = 'row' | 'column'
/** 可渲染的语义标签 / Semantic tags this component can render */
export type FlexTag =
  | 'div'
  | 'section'
  | 'article'
  | 'header'
  | 'footer'
  | 'aside'
  | 'nav'
  | 'main'
  | 'ul'
  | 'ol'
  | 'li'
  | 'form'
  | 'fieldset'
/** 显式 display：grid 用于卡片流、统计栅格这类二维布局 / Explicit display; grid covers two-dimensional layouts such as card flows and stat grids */
export type FlexDisplay = 'flex' | 'inline-flex' | 'grid' | 'inline-grid'

type BreakpointMap<T> = Partial<Record<Breakpoint, T>>

export interface FlexProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 纵向排列的旧写法，等价 direction="column"；与 direction 同时传时以它为准 / Legacy column switch, equivalent to direction="column"; wins over direction when both are set */
  vertical?: boolean
  /** 换行：布尔值走内联，断点映射走 CSS 变量 / Wrapping: a boolean stays inline, a breakpoint map goes through CSS variables */
  wrap?: Responsive<boolean>
  /** 间距：数字按 px 处理；支持断点映射 / Gap: numbers are treated as px and breakpoint maps are supported */
  gap?: Responsive<number | string>
  /** 方向：标量走内联，断点映射走 CSS 变量 + 媒体查询 / Direction: a scalar stays inline, a breakpoint map uses CSS variables and media queries */
  direction?: Responsive<FlexDirection>
  align?: Responsive<FlexAlign>
  justify?: Responsive<FlexJustify>
  /** 自身 flex 简写，用于占满剩余空间 / Own flex shorthand, used to fill the remaining space */
  flex?: number | string
  inline?: boolean
  /** 渲染标签，默认 div；需要语义结构时用 as="section" 这类 / Rendered tag; defaults to div, pass as="section" for semantic structure */
  as?: FlexTag
  /** 显式 display，默认由 inline 推导为 flex / inline-flex；传 grid 当二维容器用 / Explicit display, defaulting to flex / inline-flex from inline; pass grid to use it as a two-dimensional container */
  display?: FlexDisplay
  children?: JSX.Element
}

const ALIGN: Record<FlexAlign, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
  stretch: 'stretch',
}

const JUSTIFY: Record<FlexJustify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
}

const isMap = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** 标量取值：断点映射视为未设置，交给变量路径 / Scalar read: a breakpoint map counts as unset and is handled by the variable path */
const scalarOf = <T,>(value?: Responsive<T>): T | undefined =>
  value === undefined || isMap(value) ? undefined : value

/** 断点映射取值 / Breakpoint map read */
const mapOf = <T,>(value?: Responsive<T>): BreakpointMap<T> | undefined =>
  isMap(value) ? (value as BreakpointMap<T>) : undefined

const gapCss = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/** 弹性布局：vertical / wrap / gap / align / justify / flex 的薄封装 / Flexbox layout: a thin wrapper over vertical / wrap / gap / align / justify / flex */
export function Flex(props: FlexProps) {
  const [local, rest] = splitProps(props, [
    'vertical',
    'wrap',
    'gap',
    'direction',
    'align',
    'justify',
    'flex',
    'inline',
    'as',
    'display',
    'class',
    'style',
    'children',
  ])

  const hidden = () => props.hidden === true

  if (local.vertical !== undefined && local.direction !== undefined) {
    devWarn('Flex: "vertical" takes precedence over "direction"; please use only one of them.')
  }

  /** 内联方向：vertical 优先于标量 direction；都没传时保持旧默认 row / Inline direction: vertical wins over a scalar direction, and the legacy row default is kept when neither is set */
  const inlineDirection = () => {
    if (local.vertical !== undefined) return local.vertical ? 'column' : 'row'
    if (local.direction === undefined) return 'row'
    // 断点映射时不写内联，交给 CSS 变量 / No inline rule for a breakpoint map; the CSS variables take over
    return scalarOf(local.direction)
  }

  /**
   * 断点映射写入 CSS 变量，并给容器打上 data-ew-{断点} 标记，
   * 由 flex.css 的媒体查询按断点覆盖，SSR 首屏即正确。
   * Breakpoint maps are written to CSS variables together with data-ew-{breakpoint}
   * markers, so flex.css can override them inside media queries and SSR is correct on
   * the first paint.
   */
  const responsiveVars = createMemo(() => {
    const vars: Record<string, string> = {}
    const marks = new Set<Breakpoint>()

    const push = (
      name: string,
      map: Record<string, unknown> | undefined,
      toCss: (value: unknown) => string | undefined,
    ) => {
      if (!map) return
      for (const breakpoint of BREAKPOINT_NAMES) {
        const raw = map[breakpoint]
        if (raw === undefined) continue
        const value = toCss(raw)
        if (value === undefined) continue
        vars[`--ew-flex-${name}${breakpoint === 'base' ? '' : `-${breakpoint}`}`] = value
        if (breakpoint !== 'base') marks.add(breakpoint)
      }
    }

    // 旧的内联路径生效时忽略同一属性的断点映射 / Skip the map of a property that is already handled inline
    push(
      'direction',
      local.vertical === undefined ? mapOf(local.direction) : undefined,
      value => String(value),
    )
    push('wrap', mapOf(local.wrap), value => (value ? 'wrap' : 'nowrap'))
    push('gap', mapOf(local.gap), value => (isNumber(value) ? `${value}px` : String(value)))
    push('align', mapOf(local.align), value => ALIGN[value as FlexAlign])
    push('justify', mapOf(local.justify), value => JUSTIFY[value as FlexJustify])

    return { vars, marks }
  })

  const style = () => {
    const base: JSX.CSSProperties = {
      // 内联 display 会覆盖 [hidden] 的 UA 样式，隐藏时需要显式写 none
      // The inline display overrides the UA [hidden] rule, so hiding sets none explicitly
      display: hidden() ? 'none' : (local.display ?? (local.inline ? 'inline-flex' : 'flex')),
    }

    const direction = inlineDirection()
    if (direction) base['flex-direction'] = direction

    const wrap = scalarOf(local.wrap)
    if (wrap !== undefined) base['flex-wrap'] = wrap ? 'wrap' : 'nowrap'

    const gap = scalarOf(local.gap)
    if (gap !== undefined) base.gap = gapCss(gap)

    const align = scalarOf(local.align)
    if (align) base['align-items'] = ALIGN[align]

    const justify = scalarOf(local.justify)
    if (justify) base['justify-content'] = JUSTIFY[justify]

    if (local.flex !== undefined) base.flex = local.flex

    return mergeStyle({ ...base, ...responsiveVars().vars } as JSX.CSSProperties, local.style)
  }

  const marker = (breakpoint: Breakpoint) =>
    responsiveVars().marks.has(breakpoint) ? '' : undefined

  return (
    <Dynamic
      {...rest}
      component={local.as ?? 'div'}
      class={cn('ew-flex', local.class)}
      style={style()}
      data-ew-sm={marker('sm')}
      data-ew-md={marker('md')}
      data-ew-lg={marker('lg')}
      data-ew-xl={marker('xl')}
    >
      {local.children}
    </Dynamic>
  )
}