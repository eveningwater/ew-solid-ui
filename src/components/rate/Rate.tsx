import { For, createSignal, splitProps } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { Button } from '../button'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface RateProps {
  value?: number
  /** 星星数量，默认 5 / Number of stars, defaults to 5 */
  count?: number
  /** 星星尺寸：数字按 px 处理，写入 --ew-rate-size / Star size: numbers are treated as px and written to --ew-rate-size */
  size?: number | string
  /** 评分组的可访问名称，默认取语言包的「评分」 / Accessible name of the rating group; defaults to the locale "Rating" copy */
  ariaLabel?: string
  /** 允许半星 / Allow half stars */
  allowHalf?: boolean
  /** 再次点击当前分值可清零，默认 true / Clicking the current value clears it, defaults to true */
  allowClear?: boolean
  disabled?: boolean
  onChange?: (value: number) => void
  class?: string
}

/**
 * 评分：固定数量的星星按钮，交互与视觉差异较大，使用原生 button 承载（带 aria-label）。
 * Rating: a fixed number of star buttons; because interaction and visuals differ a lot,
 * native buttons are used (with aria-label).
 */
export function Rate(props: RateProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'count',
    'size',
    'ariaLabel',
    'allowHalf',
    'allowClear',
    'disabled',
    'onChange',
    'class',
  ])
  const [inner, setInner] = createSignal(0)
  const [hover, setHover] = createSignal<number | null>(null)

  const count = () => local.count ?? 5
  // 旧版自定义语言包没有 rate 分组，缺失时退回无名 / 纯数字，避免直接抛错
  // Older custom locale packs have no rate group; fall back to an unnamed group / plain numbers instead of throwing
  const groupLabel = () => local.ariaLabel ?? t.rate?.label
  const starLabel = (index: number) =>
    t.rate?.star ? `${index + 1} ${t.rate.star}` : `${index + 1}`
  const rateStyle = () =>
    local.size === undefined
      ? undefined
      : { '--ew-rate-size': isNumber(local.size) ? `${local.size}px` : local.size }
  const current = () => local.value ?? inner()
  const display = () => hover() ?? current()

  const commit = (value: number) => {
    if (local.disabled) return
    const next = local.allowClear !== false && value === current() ? 0 : value
    setInner(next)
    local.onChange?.(next)
  }

  const valueAt = (index: number, event: MouseEvent | PointerEvent) => {
    if (!local.allowHalf) return index + 1
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    return event.clientX - rect.left < rect.width / 2 ? index + 0.5 : index + 1
  }

  return (
    <div
      class={cn('ew-rate', local.disabled && 'ew-rate--disabled', local.class)}
      style={rateStyle()}
      role="group"
      aria-label={groupLabel()}
      onPointerLeave={() => setHover(null)}
    >
      {/* 数值取当前分值而非悬停预览，避免鼠标移动不断触发读屏播报 / Use the committed score rather than the hover preview so pointer movement does not spam the announcement */}
      <span class="ew-rate__value" aria-live="polite">
        {current()} / {count()}
      </span>
      <For each={Array.from({ length: count() })}>
        {(_, index) => {
          const fill = () => {
            const value = display() - index()
            if (value >= 1) return '100%'
            if (value >= 0.5) return '50%'
            return '0%'
          }
          return (
            <Button
              variant="plain"
              class="ew-rate__item"
              disabled={local.disabled}
              aria-label={starLabel(index())}
              onPointerMove={event => setHover(valueAt(index(), event))}
              onClick={event => commit(valueAt(index(), event))}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  commit(index() + 1)
                }
              }}
            >
              <span class="ew-rate__star ew-rate__star--empty" aria-hidden="true">
                ★
              </span>
              <span
                class="ew-rate__star ew-rate__star--full"
                style={{ width: fill() }}
                aria-hidden="true"
              >
                ★
              </span>
            </Button>
          )
        }}
      </For>
    </div>
  )
}
