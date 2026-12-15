import { Show, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber, isString } from '@ew-color-picker/utils'
import { Skeleton } from '../skeleton'
import { cn } from '../../utils/cn'

export interface StatisticProps {
  title?: JSX.Element | string
  value: number | string
  /** 小数位数（仅数值生效） / Decimal places, numeric values only */
  precision?: number
  prefix?: JSX.Element | string
  suffix?: JSX.Element | string
  groupSeparator?: string
  decimalSeparator?: string
  loading?: boolean
  /**
   * 数值容器标签：随交互实时变化的读数用 output，读屏会按 status 播报；
   * 静态统计保持 div，避免每次刷新都打扰读屏
   * Tag of the value wrapper: use output for live readouts announced as status, while static
   * statistics stay a div so refreshes do not interrupt screen readers
   */
  as?: 'div' | 'output'
  /** output 的 for，关联被读数的表单控件 id / for attribute of output, linking the controls it reports */
  for?: string
  /**
   * 是否让读屏播报 output 的变化；默认 false，output 会带 aria-live="off"，
   * 拖动中的高频读数不会刷屏，需要播报时显式打开
   * Whether screen readers announce output changes; defaults to false so the output carries
   * aria-live="off" and high-frequency readouts do not flood the reader; opt in explicitly
   */
  live?: boolean
  /**
   * DOM 顺序：默认标题在上；value-first 让数值在前、标签在后，
   * 视觉顺序与读屏顺序保持一致（不用 column-reverse 反转）
   * DOM order: the title comes first by default; value-first puts the value before the label
   * so the visual order and the screen-reader order stay identical (no column-reverse).
   */
  layout?: 'title-first' | 'value-first'
  class?: string
}

/** 数值统计：千分位、精度、前后缀与加载骨架 / Statistic: thousands grouping, precision, affixes and a loading skeleton */
export function Statistic(props: StatisticProps) {
  const [local] = splitProps(props, [
    'title',
    'value',
    'precision',
    'prefix',
    'suffix',
    'groupSeparator',
    'decimalSeparator',
    'loading',
    'as',
    'for',
    'live',
    'layout',
    'class',
  ])

  const formatted = () => {
    if (isString(local.value)) return local.value
    const fixed =
      isNumber(local.precision) ? local.value.toFixed(local.precision) : String(local.value)
    const [integer, decimal] = fixed.split('.')
    const sign = integer.startsWith('-') ? '-' : ''
    const digits = sign ? integer.slice(1) : integer
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, local.groupSeparator ?? ',')
    return `${sign}${grouped}${decimal !== undefined ? (local.decimalSeparator ?? '.') + decimal : ''}`
  }

  const title = () => (
    <Show when={local.title}>
      <div class="ew-statistic__title">{local.title}</div>
    </Show>
  )

  const value = () => (
    <Show when={!local.loading} fallback={<Skeleton rows={1} title={false} />}>
      <Dynamic
        component={local.as === 'output' ? 'output' : 'div'}
        class="ew-statistic__value"
        for={local.as === 'output' ? local.for : undefined}
        aria-live={local.as === 'output' && !local.live ? 'off' : undefined}
      >
        <Show when={local.prefix}>
          <span class="ew-statistic__prefix">{local.prefix}</span>
        </Show>
        <span class="ew-statistic__number">{formatted()}</span>
        <Show when={local.suffix}>
          <span class="ew-statistic__suffix">{local.suffix}</span>
        </Show>
      </Dynamic>
    </Show>
  )

  return (
    <div
      class={cn(
        'ew-statistic',
        local.layout === 'value-first' && 'ew-statistic--value-first',
        local.class,
      )}
    >
      <Show when={local.layout === 'value-first'} fallback={<>{title()}{value()}</>}>
        {value()}
        {title()}
      </Show>
    </div>
  )
}
