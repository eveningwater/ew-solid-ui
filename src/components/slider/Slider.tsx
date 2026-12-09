import { Show, createSignal, createUniqueId, splitProps } from 'solid-js'
import { cn } from '../../utils/cn'

export interface SliderProps {
  value?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** 右侧显示当前值 / Show the current value on the right */
  showValue?: boolean
  onChange?: (value: number) => void
  /** 拖动结束（pointerup / keyup）时触发 / Fired when dragging ends (pointerup / keyup) */
  onAfterChange?: (value: number) => void
  /** 无可见文字标签时提供可访问名称 / Accessible name when no visible text label is present */
  ariaLabel?: string
  class?: string
}

/** 滑块：原生 range 承载交互，主题色通过渐变填充轨道 / Slider: a native range drives interaction and the accent fills the track via a gradient */
export function Slider(props: SliderProps) {
  const [local] = splitProps(props, [
    'value',
    'min',
    'max',
    'step',
    'disabled',
    'showValue',
    'onChange',
    'onAfterChange',
    'ariaLabel',
    'class',
  ])
  const [inner, setInner] = createSignal(props.value ?? props.min ?? 0)
  // 读数 output 通过 for 关联到 range，读屏会把两者当成一组
  // The readout output links to the range with for so assistive tech treats them as a pair
  const inputId = createUniqueId()

  const min = () => local.min ?? 0
  const max = () => local.max ?? 100
  const current = () => local.value ?? inner()
  const percent = () => ((current() - min()) / (max() - min() || 1)) * 100

  const update = (value: number) => {
    setInner(value)
    local.onChange?.(value)
  }

  return (
    <div class={cn('ew-slider', local.disabled && 'ew-slider--disabled', local.class)}>
      <input
        type="range"
        id={inputId}
        class="ew-slider__input"
        min={min()}
        max={max()}
        step={local.step ?? 1}
        value={current()}
        disabled={local.disabled}
        aria-label={local.ariaLabel}
        style={{ '--ew-slider-percent': `${percent()}%` }}
        onInput={event => update(Number(event.currentTarget.value))}
        onPointerUp={() => local.onAfterChange?.(current())}
        onKeyUp={() => local.onAfterChange?.(current())}
      />
      <Show when={local.showValue}>
        <output class="ew-slider__value" for={inputId}>{current()}</output>
      </Show>
    </div>
  )
}
