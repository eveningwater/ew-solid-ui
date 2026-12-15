import { Show, createSignal, createUniqueId, splitProps } from 'solid-js'
import { cn } from '../../utils/cn'
import { useFormItemContext, useFormItemControlId, useFormItemField } from '../form/FormItemContext'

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
        style={{ '--ew-slider-percent': `${percent()}%` }}
        onInput={event => update(Number(event.currentTarget.value))}
        onBlur={() => bound()?.onBlur()}
        onPointerUp={() => local.onAfterChange?.(current())}
        onKeyUp={() => local.onAfterChange?.(current())}
      />
      <Show when={local.showValue}>
        <output class="ew-slider__value" for={inputId()}>{current()}</output>
      </Show>
    </div>
  )
}
