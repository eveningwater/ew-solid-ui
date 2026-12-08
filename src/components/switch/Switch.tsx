import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Spin } from '../spin'
import { cn } from '../../utils/cn'

export interface SwitchProps {
  checked?: boolean
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md' | 'lg'
  checkedText?: string
  uncheckedText?: string
  /** 标签：整体包进 <label>，点文字也能切换 / Label: wraps the control in a <label>, so clicking the text also toggles it */
  label?: JSX.Element
  /** 开关本体的可访问名称，label 为复杂节点时使用 / Accessible name for the switch, used when label holds rich content */
  'aria-label'?: string
  id?: string
  /** 表单字段名；提供后同步输出一个隐藏 checkbox 参与表单提交 / Form field name; a hidden checkbox is rendered so the value submits with the form */
  name?: string
  /** 表单提交值，缺省为浏览器默认的 on / Submitted value, defaults to the browser "on" */
  value?: string
  /** 表单必填标记 / Mark the hidden checkbox as required */
  required?: boolean
  onChange?: (checked: boolean) => void
  class?: string
}

/**
 * 开关：独立的 role=switch 控件，不是按钮变体，使用原生 button 承载。
 * Switch: a standalone role=switch control, not a button variant; it is hosted by a native button.
 * 原生 button 已自带 Enter / Space 与焦点行为；传 label 时整行包在 label 里，点文字即可切换。
 * A native button already provides Enter / Space handling and focus behavior; with label the whole
 * row is wrapped in a label element, so clicking the text toggles it as well.
 */
export function Switch(props: SwitchProps) {
  const [local] = splitProps(props, [
    'checked',
    'disabled',
    'loading',
    'size',
    'checkedText',
    'uncheckedText',
    'label',
    'aria-label',
    'id',
    'name',
    'value',
    'required',
    'onChange',
    'class',
  ])
  const [inner, setInner] = createSignal(false)
  const checked = () => local.checked ?? inner()
  const inactive = () => !!local.disabled || !!local.loading

  const toggle = () => {
    if (inactive()) return
    const next = !checked()
    setInner(next)
    local.onChange?.(next)
  }

  /** 字符串 label 直接作为开关的可访问名称 / A string label doubles as the switch's accessible name */
  const switchLabel = () =>
    local['aria-label'] ?? (isString(local.label) ? local.label : undefined)

  return (
    <Dynamic
      component={local.label === undefined ? 'span' : 'label'}
      class={cn(
        'ew-switch',
        checked() && 'ew-switch--checked',
        local.size === 'sm' && 'ew-switch--sm',
        local.size === 'lg' && 'ew-switch--lg',
        inactive() && 'ew-switch--disabled',
        local.class,
      )}
    >
      <Show when={local.label !== undefined}>
        <span class="ew-switch__label">{local.label}</span>
      </Show>
      <Show when={local.uncheckedText || local.checkedText}>
        <span class="ew-switch__text">
          {checked() ? local.checkedText : local.uncheckedText}
        </span>
      </Show>
      <Button
        variant="plain"
        class="ew-switch__track"
        role="switch"
        id={local.id}
        aria-label={switchLabel()}
        aria-checked={checked()}
        disabled={inactive()}
        onClick={toggle}
      >
        <span class="ew-switch__thumb">
          <Show when={local.loading}>
            <Spin size={10} />
          </Show>
        </span>
      </Button>
      {/* 隐藏 checkbox 只负责表单提交，交互仍由上面的 button 承担 / The hidden checkbox only carries form submission; interaction stays on the button above */}
      <input
        type="checkbox"
        class="ew-switch__input"
        name={local.name}
        value={local.value}
        checked={checked()}
        required={local.required}
        disabled={inactive()}
        aria-hidden="true"
        tabindex={-1}
      />
    </Dynamic>
  )
}
