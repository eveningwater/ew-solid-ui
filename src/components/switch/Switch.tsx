import { Show, createSignal, splitProps } from 'solid-js'
import { cn } from '../../utils/cn'

export interface SwitchProps {
  checked?: boolean
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md'
  checkedText?: string
  uncheckedText?: string
  onChange?: (checked: boolean) => void
  class?: string
}

/**
 * 开关：独立的 role=switch 控件，不是按钮变体，使用原生 button 承载。
 * 原生 button 已自带 Enter / Space 与焦点行为。
 */
export function Switch(props: SwitchProps) {
  const [local] = splitProps(props, [
    'checked',
    'disabled',
    'loading',
    'size',
    'checkedText',
    'uncheckedText',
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

  return (
    <span
      class={cn(
        'ew-switch',
        checked() && 'ew-switch--checked',
        local.size === 'sm' && 'ew-switch--sm',
        inactive() && 'ew-switch--disabled',
        local.class,
      )}
    >
      <Show when={local.uncheckedText || local.checkedText}>
        <span class="ew-switch__text">
          {checked() ? local.checkedText : local.uncheckedText}
        </span>
      </Show>
      <button
        type="button"
        class="ew-switch__track"
        role="switch"
        aria-checked={checked()}
        disabled={inactive()}
        onClick={toggle}
      >
        <span class="ew-switch__thumb">
          <Show when={local.loading}>
            <span class="ew-switch__spinner" />
          </Show>
        </span>
      </button>
    </span>
  )
}
