import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render, isServer } from 'solid-js/web'
import { Checkbox as RawCheckbox, type CheckboxOptions } from '@ew-color-picker/checkbox'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'
import { staticText } from '../../utils/ssr'

export interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: JSX.Element
  disabled?: boolean
  ariaLabel?: string
  /** 半选态（如表格全选框） / Indeterminate state (e.g. a table select-all box) */
  indeterminate?: boolean
  class?: string
}

/**
 * 复选框：三态、label 节点、表单属性全部由 @ew-color-picker/checkbox 提供，
 * 本组件负责把 Solid 的 JSX label 渲染成节点并同步受控状态。
 * Checkbox: the tri-state behavior, label node and form attributes all come from
 * @ew-color-picker/checkbox; this component renders the Solid JSX label into a node
 * and keeps the controlled state in sync.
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
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染 / Clear the SSR static markup so it does not duplicate the vendor instance
    hostEl.innerHTML = ''
    labelEl = document.createElement('span')
    labelEl.className = 'ew-checkbox__label-content'
    disposeLabel = render(() => local.label, labelEl)

    instance = new RawCheckbox({
      checked: local.checked,
      indeterminate: local.indeterminate ?? false,
      label: local.label ? labelEl : undefined,
      disabled: local.disabled ?? false,
      prefix: UI_PREFIX,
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

  // 服务端：输出静态复选框，label 仅支持纯文本 / Server side: emit a static checkbox, the label only supports plain text
  if (isServer) {
    return (
      <span
        class="ew-checkbox-host"
        innerHTML={RawCheckbox.renderStatic(
          withStaticPrefix({
            checked: local.checked,
            indeterminate: local.indeterminate ?? false,
            disabled: local.disabled ?? false,
            label: staticText(local.label) || undefined,
            className: cn('ew-checkbox', local.class),
            attrs: buildAttrs(),
          } satisfies CheckboxOptions),
        )}
      />
    )
  }

  return (
    <span
      class="ew-checkbox-host"
      ref={el => {
        hostEl = el
      }}
    />
  )
}
