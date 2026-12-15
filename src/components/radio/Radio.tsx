import { For, Show, createContext, createUniqueId, splitProps, useContext, type JSX } from 'solid-js'
import { isShallowObject } from '@ew-color-picker/utils'
import { useFormItemContext, useFormItemControlId, useFormItemField } from '../form/FormItemContext'
import { cn } from '../../utils/cn'

type RadioValue = string | number

interface RadioGroupContextValue {
  value: () => RadioValue | undefined
  name: string
  disabled: () => boolean
  select: (value: RadioValue) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue>()

export interface RadioProps {
  /** 该选项的值（配合 RadioGroup 使用） / Value of this option (used together with RadioGroup) */
  value?: RadioValue
  checked?: boolean
  disabled?: boolean
  onChange?: (checked: boolean) => void
  /** 原生 input 的 id；未传时复用 FormItemContext 的 controlId / Native input id; falls back to the FormItemContext controlId */
  id?: string
  /** 原生 input 的 name，缺省复用 RadioGroup 的 name / Native input name, defaults to the RadioGroup name */
  name?: string
  class?: string
  children?: JSX.Element
}

/** 单选框：原生 radio + 自定义圆点，配合 RadioGroup 时由上下文托管选中态 / Radio: native radio input plus a custom dot; RadioGroup manages the checked state through context */
export function Radio(props: RadioProps) {
  const [local] = splitProps(props, [
    'value',
    'checked',
    'disabled',
    'onChange',
    'id',
    'name',
    'class',
    'children',
  ])
  const group = useContext(RadioGroupContext)
  const formItem = useFormItemContext()

  const checked = () => (group ? group.value() === local.value : !!local.checked)
  const disabled = () => !!local.disabled || (group?.disabled() ?? false)
  // 组内选项不复用 FormItem 的 controlId，避免所有 radio 拿到同一个 id / Options in a group do not reuse the FormItem controlId, so their ids stay unique
  const inputId = () => local.id ?? (group ? undefined : formItem?.controlId)

  useFormItemControlId(() => local.id)

  return (
    <label
      class={cn(
        'ew-radio',
        checked() && 'ew-radio--checked',
        disabled() && 'ew-radio--disabled',
        local.class,
      )}
    >
      <input
        type="radio"
        class="ew-radio__input"
        id={inputId()}
        name={local.name ?? group?.name}
        value={String(local.value ?? '')}
        checked={checked()}
        disabled={disabled()}
        onChange={event => {
          if (!event.currentTarget.checked) return
          if (group) group.select(local.value ?? '')
          local.onChange?.(true)
        }}
      />
      <span class="ew-radio__dot" aria-hidden="true" />
      <Show when={local.children !== undefined}>
        <span class="ew-radio__label">{local.children}</span>
      </Show>
    </label>
  )
}

export interface RadioOption {
  label: JSX.Element | string
  value: RadioValue
  disabled?: boolean
}

export interface RadioGroupProps {
  /** 选项列表；也可直接写 Radio 子元素 / Option list; Radio children can also be passed directly */
  options?: (RadioOption | RadioValue)[]
  /** 受控值；放在带 name 的 FormItem 里时可省略 / Controlled value; can be omitted inside a named FormItem */
  value?: RadioValue
  onChange?: (value: RadioValue) => void
  direction?: 'horizontal' | 'vertical'
  disabled?: boolean
  name?: string
  class?: string
  children?: JSX.Element
}

/** 单选组：统一 name、选中值与禁用态 / Radio group: shares the name, checked value and disabled state */
export function RadioGroup(props: RadioGroupProps) {
  const [local] = splitProps(props, [
    'options',
    'value',
    'onChange',
    'direction',
    'disabled',
    'name',
    'class',
    'children',
  ])
  const name = local.name ?? `ew-radio-${createUniqueId()}`
  const formItem = useFormItemContext()
  const formField = useFormItemField()
  /** 显式 value 优先，其次取 FormItem 字段值 / Explicit value wins, then the FormItem field value */
  const current = () => local.value ?? (formField?.value() as RadioValue | undefined)
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)
  const normalized = (option: RadioOption | RadioValue): RadioOption =>
    isShallowObject(option) ? option : { label: String(option), value: option }

  return (
    <RadioGroupContext.Provider
      value={{
        value: () => current(),
        name,
        disabled: () => !!local.disabled,
        select: value => {
          bound()?.onInput(value)
          local.onChange?.(value)
        },
      }}
    >
      <div
        class={cn('ew-radio-group', local.direction === 'vertical' && 'ew-radio-group--vertical', local.class)}
        role="radiogroup"
        aria-labelledby={formItem?.labelId?.()}
        onFocusOut={event => {
          const next = event.relatedTarget as Node | null
          if (next && event.currentTarget.contains(next)) return
          bound()?.onBlur()
        }}
      >
        <Show when={local.options} fallback={local.children}>
          <For each={local.options}>
            {(option, index) => {
              const item = normalized(option)
              return (
                <Radio
                  // 第一个选项接管 FormItem 的 controlId，让 label 的 for 有落点 / The first option takes the FormItem controlId so the label's for has a target
                  id={index() === 0 ? formItem?.controlId : undefined}
                  value={item.value}
                  disabled={item.disabled}
                >
                  {item.label}
                </Radio>
              )
            }}
          </For>
        </Show>
      </div>
    </RadioGroupContext.Provider>
  )
}
