import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render } from 'solid-js/web'
import { Checkbox as RawCheckbox, type CheckboxOptions } from '@ew-color-picker/checkbox'
import { cn } from '../../utils/cn'

export interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: JSX.Element
  disabled?: boolean
  ariaLabel?: string
  /** 半选态（如表格全选框） */
  indeterminate?: boolean
  class?: string
}

/**
 * 复选框：三态、label 节点、表单属性全部由 @ew-color-picker/checkbox 提供，
 * 本组件负责把 Solid 的 JSX label 渲染成节点并同步受控状态。
 */
export function Checkbox(props: CheckboxProps) {
  const [local] = splitProps(props, [
    'checked',
    'onChange',
    'label',
    'disabled',
    'ariaLabel',
    'indeterminate',
    'class',
  ])

  let hostEl: HTMLSpanElement | undefined
  let instance: RawCheckbox | undefined
  let labelEl: HTMLSpanElement | undefined
  let disposeLabel: (() => void) | undefined

  const buildAttrs = () => (local.ariaLabel ? { 'aria-label': local.ariaLabel } : undefined)

  onMount(() => {
    if (!hostEl) return
    labelEl = document.createElement('span')
    labelEl.className = 'ew-checkbox__label-content'
    disposeLabel = render(() => local.label, labelEl)

    instance = new RawCheckbox({
      checked: local.checked,
      indeterminate: local.indeterminate ?? false,
      label: local.label ? labelEl : undefined,
      disabled: local.disabled ?? false,
      prefix: 'ewcp-',
      className: cn('ew-checkbox', local.class),
      attrs: buildAttrs(),
      onChange: checked => local.onChange(checked),
    } satisfies CheckboxOptions)
    instance.mount(hostEl)
  })

  createEffect(() => {
    if (!instance) return
    const checked = local.checked
    if (instance.isChecked() !== checked) instance.setChecked(checked, false)
    const indeterminate = local.indeterminate ?? false
    if (instance.isIndeterminate() !== indeterminate) instance.setIndeterminate(indeterminate)
    instance.setDisabled(local.disabled ?? false)
    instance.setLabel(local.label ? (labelEl as HTMLSpanElement) : '')
    instance.setAttrs(buildAttrs())
  })

  onCleanup(() => {
    instance?.destroy()
    instance = undefined
    disposeLabel?.()
    disposeLabel = undefined
    labelEl = undefined
  })

  return (
    <span
      class="ew-checkbox-host"
      ref={el => {
        hostEl = el
      }}
    />
  )
}
