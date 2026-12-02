import { Show, splitProps, type JSX } from 'solid-js'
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

  return (
    <div class={cn('ew-statistic', local.class)}>
      <Show when={local.title}>
        <div class="ew-statistic__title">{local.title}</div>
      </Show>
      <Show when={!local.loading} fallback={<Skeleton rows={1} title={false} />}>
        <div class="ew-statistic__value">
          <Show when={local.prefix}>
            <span class="ew-statistic__prefix">{local.prefix}</span>
          </Show>
          <span class="ew-statistic__number">{formatted()}</span>
          <Show when={local.suffix}>
            <span class="ew-statistic__suffix">{local.suffix}</span>
          </Show>
        </div>
      </Show>
    </div>
  )
}
