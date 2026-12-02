import { For, createEffect, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { isFunction, isNumber, isString } from '@ew-color-picker/utils'
import { CheckableTag } from './CheckableTag'
import { cn } from '../../utils/cn'

export type CheckableTagValue = string | number

export interface CheckableTagOption {
  value: CheckableTagValue
  label: JSX.Element
  class?: string
  style?: JSX.CSSProperties
}

export type CheckableTagGroupSlot = 'root' | 'item'
type SlotRecord<T> = Partial<Record<CheckableTagGroupSlot, T>>

export interface CheckableTagGroupProps {
  /** 选项：原始值或 { value, label, class, style } / Options: a raw value or { value, label, class, style } */
  options?: (CheckableTagOption | CheckableTagValue)[]
  /** 受控值；multiple 时为数组 / Controlled value; an array when multiple is set */
  value?: CheckableTagValue | CheckableTagValue[] | null
  defaultValue?: CheckableTagValue | CheckableTagValue[] | null
  multiple?: boolean
  disabled?: boolean
  class?: string
  style?: JSX.CSSProperties
  classNames?: SlotRecord<string> | ((info: { props: CheckableTagGroupProps }) => SlotRecord<string>)
  styles?: SlotRecord<JSX.CSSProperties> | ((info: { props: CheckableTagGroupProps }) => SlotRecord<JSX.CSSProperties>)
  onChange?: (value: CheckableTagValue | CheckableTagValue[] | null) => void
}

/** 可选中标签组：单选 / 多选，对齐 antd Tag.CheckableTagGroup / Checkable tag group supporting single or multiple selection, matching antd Tag.CheckableTagGroup */
export function CheckableTagGroup(props: CheckableTagGroupProps) {
  const [local] = splitProps(props, [
    'options',
    'value',
    'defaultValue',
    'multiple',
    'disabled',
    'class',
    'style',
    'classNames',
    'styles',
    'onChange',
  ])

  const pickSlot = <T,>(source: SlotRecord<T> | ((info: { props: CheckableTagGroupProps }) => SlotRecord<T>) | undefined, slot: CheckableTagGroupSlot) =>
    isFunction(source) ? source({ props })[slot] : source?.[slot]
  const slotClass = (slot: CheckableTagGroupSlot) => pickSlot(local.classNames, slot)
  const slotStyle = (slot: CheckableTagGroupSlot) => pickSlot(local.styles, slot)

  const options = createMemo<CheckableTagOption[]>(() =>
    (local.options ?? []).map(option =>
      isString(option) || isNumber(option)
        ? { value: option, label: String(option) }
        : option,
    ),
  )

  const [inner, setInner] = createSignal<CheckableTagValue | CheckableTagValue[] | null>(
    local.defaultValue ?? (local.multiple ? [] : null),
  )

  createEffect(() => {
    const value = local.value
    if (value !== undefined) setInner(value)
  })

  const current = () => (local.value !== undefined ? local.value : inner())

  const isChecked = (value: CheckableTagValue) =>
    local.multiple
      ? (Array.isArray(current()) ? (current() as CheckableTagValue[]) : []).includes(value)
      : current() === value

  const handleChange = (checked: boolean, option: CheckableTagOption) => {
    let next: CheckableTagValue | CheckableTagValue[] | null
    if (local.multiple) {
      const list = Array.isArray(current()) ? [...(current() as CheckableTagValue[])] : []
      next = checked ? [...list, option.value] : list.filter(item => item !== option.value)
    } else {
      next = checked ? option.value : null
    }
    if (local.value === undefined) setInner(next)
    local.onChange?.(next)
  }

  return (
    <div
      class={cn('ew-tag-checkable-group', local.disabled && 'ew-tag-checkable-group--disabled', slotClass('root'), local.class)}
      style={{ ...(slotStyle('root') ?? {}), ...(local.style ?? {}) }}
    >
      <For each={options()}>
        {option => (
          <CheckableTag
            checked={isChecked(option.value)}
            disabled={local.disabled}
            class={cn('ew-tag-checkable-group__item', slotClass('item'), option.class)}
            style={{ ...(slotStyle('item') ?? {}), ...(option.style ?? {}) }}
            onChange={checked => handleChange(checked, option)}
          >
            {option.label}
          </CheckableTag>
        )}
      </For>
    </div>
  )
}