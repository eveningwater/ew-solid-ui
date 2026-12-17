import { Show, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'

export type IconTextSize = 'xs' | 'sm' | 'md' | 'lg'
export type IconTextTag = 'span' | 'div' | 'p' | 'label'

export interface IconTextProps extends Omit<JSX.HTMLAttributes<HTMLElement>, 'children'> {
  /** 前置图标，直接传 <Icon /> 节点 / Leading icon; pass an <Icon /> node */
  icon: JSX.Element
  /** 字号，走 --ew-font-size-* 令牌，默认 md / Font size from the --ew-font-size-* tokens; defaults to md */
  size?: IconTextSize
  /** 图标与文字间距，数字按 px 处理，默认 6 / Gap between icon and text, numbers as px; defaults to 6 */
  gap?: number | string
  /** 渲染标签，默认 span / Rendered tag; defaults to span */
  as?: IconTextTag
  class?: string
  children?: JSX.Element
}

const toCss = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/**
 * 图标 + 文字的对齐原语：一行内把图标与文案垂直居中并留出固定间距，
 * 供 Text / Title / Flex 内部复用，不必在每个业务组件里重写 flex 与 gap。
 * Icon + text alignment atom: centres an icon and its label in one line with a fixed gap,
 * so Text / Title / Flex can reuse it instead of re-declaring flex and gap per component.
 */
export function IconText(props: IconTextProps) {
  const [local, rest] = splitProps(props, ['icon', 'size', 'gap', 'as', 'class', 'style', 'children'])

  const style = () =>
    mergeStyle(
      local.gap === undefined
        ? {}
        : ({ '--ew-icon-text-gap': toCss(local.gap) } as JSX.CSSProperties),
      local.style,
    )

  return (
    <Dynamic
      {...rest}
      component={local.as ?? 'span'}
      class={cn(
        'ew-icon-text',
        local.size && local.size !== 'md' && `ew-icon-text--${local.size}`,
        local.class,
      )}
      style={style()}
    >
      <Show when={local.icon}>
        <span class="ew-icon-text__icon" aria-hidden="true">
          {local.icon}
        </span>
      </Show>
      <span class="ew-icon-text__label">{local.children}</span>
    </Dynamic>
  )
}