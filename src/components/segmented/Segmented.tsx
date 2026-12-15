import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { cn } from '../../utils/cn'

export interface SegmentedOption<T extends string = string> {
  label: JSX.Element | string
  value: T
  icon?: JSX.Element
  disabled?: boolean
}

export interface SegmentedProps<T extends string = string> {
  options: SegmentedOption<T>[]
  value?: T
  defaultValue?: T
  onChange?: (value: T) => void
  /** 撑满父容器宽度 / Stretch to the full width of the parent */
  block?: boolean
  /**
   * 每个选项的最小宽度（px）：选项不再被省略号压缩，容器过窄时改为横向滚动
   * Minimum width of each option in px: options stop collapsing into an ellipsis and the
   * control scrolls horizontally when it is narrower than the options.
   */
  minItemWidth?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  class?: string
}

/**
 * 分段控制器：radiogroup 语义 + 滑块指示器。
 * Segmented control: radiogroup semantics plus a sliding thumb indicator.
 * 选项是固定数量的单选项，用原生 button 才能保持 role=radio 的语义与滑块定位。
 * Options form a fixed set of radios; native buttons keep role=radio semantics and thumb positioning intact.
 */
export function Segmented<T extends string = string>(props: SegmentedProps<T>) {
  const [local] = splitProps(props, [
    'options',
    'value',
    'defaultValue',
    'onChange',
    'block',
    'minItemWidth',
    'size',
    'disabled',
    'class',
  ])
  const [inner, setInner] = createSignal<T | ''>(
    local.defaultValue ?? local.options[0]?.value ?? '',
  )

  const active = () => local.value ?? inner()
  const activeIndex = createMemo(() => local.options.findIndex(item => item.value === active()))

  const select = (option: SegmentedOption<T>) => {
    if (local.disabled || option.disabled) return
    setInner(() => option.value)
    local.onChange?.(option.value)
  }

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const enabled = local.options
      .map((option, i) => ({ option, i }))
      .filter(entry => !entry.option.disabled && !local.disabled)
    if (!enabled.length) return

    const current = enabled.findIndex(entry => entry.i === index)
    let next = current
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = enabled.length - 1
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % enabled.length
    else next = (current - 1 + enabled.length) % enabled.length

    const target = enabled[next]
    select(target.option)
    const trigger = event.currentTarget as HTMLElement
    const radio = trigger.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[target.i]
    radio?.focus()
  }

  return (
    <div
      class={cn(
        'ew-segmented',
        `ew-segmented--${local.size ?? 'md'}`,
        local.block && 'ew-segmented--block',
        local.minItemWidth !== undefined && 'ew-segmented--sized',
        local.disabled && 'ew-segmented--disabled',
        local.class,
      )}
      role="radiogroup"
      style={{
        '--ew-segmented-count': String(local.options.length),
        ...(local.minItemWidth !== undefined
          ? { '--ew-segmented-min-item': `${local.minItemWidth}px` }
          : {}),
      }}
    >
      <span
        class="ew-segmented__thumb"
        aria-hidden="true"
        style={{ transform: `translateX(${Math.max(activeIndex(), 0) * 100}%)` }}
      />
      <For each={local.options}>
        {(option, index) => (
          <Button
            variant="plain"
            role="radio"
            aria-checked={option.value === active()}
            class={cn('ew-segmented__item', {
              'ew-segmented__item--active': option.value === active(),
            })}
            tabindex={option.value === active() ? 0 : -1}
            disabled={local.disabled || option.disabled}
            onClick={() => select(option)}
            onKeyDown={event => onKeyDown(event, index())}
          >
            <Show when={option.icon}>
              <span class="ew-segmented__icon">{option.icon}</span>
            </Show>
            <span class="ew-segmented__label">{option.label}</span>
          </Button>
        )}
      </For>
    </div>
  )
}
