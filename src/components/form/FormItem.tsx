import { Show, createSignal, createUniqueId, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { useFormContext } from './Form'
import { FormItemContext } from './FormItemContext'

export interface FormItemProps {
  /** 标签文案；传 JSX 可放富文本，交互按钮请用 labelExtra / Label copy; pass JSX for rich text, and use labelExtra for action buttons */
  label?: string | JSX.Element
  /** 标签行右侧的插槽（如「朗读」按钮），与 label 同一行 / Slot on the right of the label row (e.g. a read-aloud button), sharing the label line */
  labelExtra?: JSX.Element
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
    'labelExtra',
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
  // label 的 for 指向这个 id，内部 InputField / TextareaField 未显式传 name 时复用它
  // The label's for points at this id; inner InputField / TextareaField reuse it when no name is given
  const controlId = `ew-form-item-${createUniqueId()}`
  // 内部控件传了显式 id 时，label 的 for 跟随它，避免指向自动生成的 id
  // When an inner control passes an explicit id, the label's for follows it instead of the generated id
  const [registeredIds, setRegisteredIds] = createSignal<string[]>([])
  const registerControlId = (id: string) => {
    setRegisteredIds(ids => [...ids, id])
    return () => setRegisteredIds(ids => ids.filter(item => item !== id))
  }
  const forId = () => registeredIds()[0] ?? controlId

  const error = () => (local.name ? ctx?.form.errors()[local.name] : undefined)
  const labelId = () => (local.label !== undefined ? `${controlId}-label` : undefined)

  return (
    <FormItemContext.Provider value={{ controlId, labelId, registerControlId }}>
      <div
        class={cn(
          'ew-form-item',
          local.status && `ew-form-item--${local.status}`,
          error() && 'ew-form-item--error',
          local.class,
        )}
      >
        <Show when={local.label !== undefined || local.labelExtra !== undefined}>
          <div
            class="ew-form-item__label-row"
            style={{ width: local.labelWidth ?? ctx?.labelWidth() }}
          >
            <Show when={local.label !== undefined}>
              <label
                id={labelId()}
                class="ew-form-item__label"
                classList={{ 'ew-form-item__label--colon': ctx?.colon() }}
                for={forId()}
              >
                {local.label}
                <Show when={local.required}>
                  <span class="ew-form-item__required" aria-hidden="true">
                    *
                  </span>
                </Show>
              </label>
            </Show>
            <Show when={local.labelExtra}>
              <div class="ew-form-item__label-extra">{local.labelExtra}</div>
            </Show>
          </div>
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
    </FormItemContext.Provider>
  )
}
