import { splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'

export type FlexAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch'
export type FlexJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

export interface FlexProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  vertical?: boolean
  wrap?: boolean
  /** 间距：数字按 px 处理 / Gap: numbers are treated as px */
  gap?: number | string
  align?: FlexAlign
  justify?: FlexJustify
  /** 自身 flex 简写，用于占满剩余空间 / Own flex shorthand, used to fill the remaining space */
  flex?: number | string
  inline?: boolean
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

/** 弹性布局：vertical / wrap / gap / align / justify / flex 的薄封装 / Flexbox layout: a thin wrapper over vertical / wrap / gap / align / justify / flex */
export function Flex(props: FlexProps) {
  const [local, rest] = splitProps(props, [
    'vertical',
    'wrap',
    'gap',
    'align',
    'justify',
    'flex',
    'inline',
    'class',
    'style',
    'children',
  ])

  const hidden = () => props.hidden === true

  const style = () =>
    mergeStyle(
      {
        // 内联 display 会覆盖 [hidden] 的 UA 样式，隐藏时需要显式写 none
        // The inline display overrides the UA [hidden] rule, so hiding sets none explicitly
        display: hidden() ? 'none' : local.inline ? 'inline-flex' : 'flex',
        'flex-direction': local.vertical ? 'column' : 'row',
        'flex-wrap': local.wrap ? 'wrap' : undefined,
        gap: isNumber(local.gap) ? `${local.gap}px` : local.gap,
        'align-items': local.align ? ALIGN[local.align] : undefined,
        'justify-content': local.justify ? JUSTIFY[local.justify] : undefined,
        flex: local.flex,
      },
      local.style,
    )

  return (
    <div {...rest} class={cn('ew-flex', local.class)} style={style()}>
      {local.children}
    </div>
  )
}
