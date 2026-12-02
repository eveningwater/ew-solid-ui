import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface CheckableTagProps {
  /** 完全受控：选中状态必须由外部传入 / Fully controlled: the checked state must be supplied from outside */
  checked: boolean
  disabled?: boolean
  icon?: JSX.Element
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
  onChange?: (checked: boolean) => void
  onClick?: (event: MouseEvent) => void
  onKeyDown?: (event: KeyboardEvent) => void
}

/** 可选中标签：checkbox 语义，对齐 antd Tag.CheckableTag / Checkable tag with checkbox semantics, matching antd Tag.CheckableTag */
export function CheckableTag(props: CheckableTagProps) {
  const [local] = splitProps(props, [
    'checked',
    'disabled',
    'icon',
    'class',
    'style',
    'children',
    'onChange',
    'onClick',
    'onKeyDown',
  ])

  const toggle = () => {
    if (local.disabled) return
    local.onChange?.(!local.checked)
  }

  return (
    <span
      class={cn(
        'ew-tag',
        'ew-tag--filled',
        'ew-tag--checkable',
        local.checked && 'ew-tag--checked',
        local.disabled && 'ew-tag--disabled',
        local.class,
      )}
      style={local.style}
      role="checkbox"
      aria-checked={local.checked}
      aria-disabled={local.disabled ? 'true' : undefined}
      tabindex={local.disabled ? -1 : 0}
      onClick={event => {
        if (local.disabled) return
        toggle()
        local.onClick?.(event)
      }}
      onKeyDown={event => {
        local.onKeyDown?.(event)
        if (event.defaultPrevented || local.disabled) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (!event.repeat) toggle()
        }
      }}
    >
      <Show when={local.icon}>
        <span class="ew-tag__icon" aria-hidden="true">
          {local.icon}
        </span>
      </Show>
      <span class="ew-tag__content">{local.children}</span>
    </span>
  )
}