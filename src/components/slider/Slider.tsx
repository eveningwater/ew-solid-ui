import { Show, createSignal, createUniqueId, splitProps } from 'solid-js'
import { cn } from '../../utils/cn'
import { devWarn } from '../../utils/logger'
import { useFormItemContext, useFormItemControlId, useFormItemField } from '../form/FormItemContext'

export interface SliderProps {
  value?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** 右侧显示当前值 / Show the current value on the right */
  showValue?: boolean
  /**
   * 读数格式化：右侧显示值与 aria-valuetext 都走这里，
   * 用于固定小数位（0.1 + 0.2 → 0.3）或拼百分比后缀
   * Readout formatter used by both the displayed value and aria-valuetext, for fixing
   * decimals (0.1 + 0.2 → 0.3) or appending a percent suffix
   */
  formatValue?: (value: number) => string
  onChange?: (value: number) => void
  /** 拖动结束（pointerup / keyup）时触发 / Fired when dragging ends (pointerup / keyup) */
  onAfterChange?: (value: number) => void
  /** 无可见文字标签时提供可访问名称 / Accessible name when no visible text label is present */
  ariaLabel?: string
  /**
   * 内部 range 的 id，外层 `<output for>` 可据此关联；缺省自动生成
   * Id of the inner range so an external `<output for>` can link to it; generated when omitted
   */
  id?: string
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
    'formatValue',
    'onChange',
    'onAfterChange',
    'ariaLabel',
    'id',
    'class',
  ])
  const [inner, setInner] = createSignal(props.value ?? props.min ?? 0)
  const formField = useFormItemField()
  const formItem = useFormItemContext()
  // 显式 id 优先，其次复用 FormItem 的 controlId，让 label 的 for 指向滑块
  // Explicit id first, then the FormItem controlId so the label's for targets the slider
  useFormItemControlId(() => local.id)

  // FormItem 的 label 会通过 for 指向滑块，此时已有可访问名称；其余场景必须显式给 ariaLabel
  // Inside a FormItem the label names the slider through for, so only standalone sliders must pass ariaLabel
  if (!local.ariaLabel && !formItem) {
    devWarn('Slider: pass "ariaLabel" so the inner range input has an accessible name.')
  }
  // 读数 output 通过 for 关联到 range，读屏会把两者当成一组；外部传 id 时沿用
  // The readout output links to the range with for so assistive tech treats them as a pair;
  // an external id wins over the generated one
  const generatedId = createUniqueId()
  const inputId = () => local.id ?? formItem?.controlId ?? generatedId

  const min = () => local.min ?? 0
  const max = () => local.max ?? 100
  /** 显式 value 优先，其次 FormItem 字段值，最后是非受控内部状态；绑定但字段为空时回到 min
   *  Explicit value, then the FormItem field value, then the uncontrolled inner state; when bound
   *  but the field is empty, fall back to min so form.reset() restores the initial display */
  const current = () => {
    if (local.value !== undefined) return local.value
    const fieldValue = formField?.value()
    if (formField) {
      return fieldValue === undefined || fieldValue === null ? min() : Number(fieldValue)
    }
    return inner()
  }
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)
  const percent = () => ((current() - min()) / (max() - min() || 1)) * 100

  /** 读数：有格式化钩子时交给调用方，否则直接用原始数值 / Readout: the formatter takes over when provided, otherwise the raw number is shown */
  const readout = () => (local.formatValue ? local.formatValue(current()) : current())

  const update = (value: number) => {
    setInner(value)
    bound()?.onInput(value)
    local.onChange?.(value)
  }

  return (
    <div class={cn('ew-slider', local.disabled && 'ew-slider--disabled', local.class)}>
      <input
        type="range"
        id={inputId()}
        class="ew-slider__input"
        min={min()}
        max={max()}
        step={local.step ?? 1}
        value={current()}
        disabled={local.disabled}
        aria-label={local.ariaLabel}
        // 有格式化钩子时同步 aria-valuetext，读屏听到的文字与界面一致
        // With a formatter the aria-valuetext follows it, so assistive tech reads the same text as the screen
        aria-valuetext={local.formatValue ? String(readout()) : undefined}
        style={{ '--ew-slider-percent': `${percent()}%` }}
        onInput={event => update(Number(event.currentTarget.value))}
        onBlur={() => bound()?.onBlur()}
        onPointerUp={() => local.onAfterChange?.(current())}
        onKeyUp={() => local.onAfterChange?.(current())}
      />
      <Show when={local.showValue}>
        <output class="ew-slider__value" for={inputId()}>{readout()}</output>
      </Show>
    </div>
  )
}
