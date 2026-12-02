import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { useFormContext } from './Form'

export interface FormItemProps {
  label?: string
  /** 与 form.rules 的 key 对应，用于展示错误 / Matches a key in form.rules and is used to display errors */
  name?: string
  required?: boolean
  /** 常驻帮助文案 / Persistent help text */
  help?: string
  /** 底部补充说明 / Supplementary note below the control */
  extra?: string
  status?: 'error' | 'warning' | 'success'
  labelWidth?: string
  class?: string
  children: JSX.Element
}

/** 表单项：标签 / 必填星号 / 控件 / 错误与帮助文案，不持有值 / Form item: label, required asterisk, control, error and help text; holds no value */
export function FormItem(props: FormItemProps) {
  const [local] = splitProps(props, [
    'label',
    'name',
    'required',
    'help',
    'extra',
    'status',
    'labelWidth',
    'class',
    'children',
  ])
  const ctx = useFormContext()

  const error = () => (local.name ? ctx?.form.errors()[local.name] : undefined)

  return (
    <div
      class={cn(
        'ew-form-item',
        local.status && `ew-form-item--${local.status}`,
        error() && 'ew-form-item--error',
        local.class,
      )}
    >
      <Show when={local.label}>
        <label
          class="ew-form-item__label"
          classList={{ 'ew-form-item__label--colon': ctx?.colon() }}
          style={{ width: local.labelWidth ?? ctx?.labelWidth() }}
        >
          {local.label}
          <Show when={local.required}>
            <span class="ew-form-item__required" aria-hidden="true">
              *
            </span>
          </Show>
        </label>
      </Show>
      <div class="ew-form-item__control">
        {local.children}
        <Show when={error()}>
          <div class="ew-form-item__error">{error()}</div>
        </Show>
        <Show when={!error() && local.help}>
          <div class="ew-form-item__help">{local.help}</div>
        </Show>
        <Show when={local.extra}>
          <div class="ew-form-item__extra">{local.extra}</div>
        </Show>
      </div>
    </div>
  )
}
