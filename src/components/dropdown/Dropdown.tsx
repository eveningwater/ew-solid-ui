import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Popover } from '../popover'
import type { TooltipPlacement } from '@ew-color-picker/tooltip'
import { cn } from '../../utils/cn'

export interface DropdownItem {
  key: string
  label: JSX.Element | string
  icon?: JSX.Element
  disabled?: boolean
  danger?: boolean
  /** 渲染为分割线（此时忽略其它字段） */
  divider?: boolean
}

export interface DropdownProps {
  items: DropdownItem[]
  onSelect?: (key: string) => void
  trigger?: 'click' | 'hover'
  placement?: TooltipPlacement
  disabled?: boolean
  class?: string
  children: JSX.Element
}

/** 下拉菜单：Popover 承载浮层与定位，菜单项为 role=menuitem */
export function Dropdown(props: DropdownProps) {
  const [local] = splitProps(props, [
    'items',
    'onSelect',
    'trigger',
    'placement',
    'disabled',
    'class',
    'children',
  ])
  const [open, setOpen] = createSignal(false)

  const select = (item: DropdownItem) => {
    if (item.disabled) return
    setOpen(false)
    local.onSelect?.(item.key)
  }

  const content = (
    <ul class="ew-dropdown" role="menu">
      <For each={local.items}>
        {item =>
          item.divider ? (
            <li class="ew-dropdown__divider" role="separator" />
          ) : (
            <li role="none">
              <button
                type="button"
                role="menuitem"
                class="ew-dropdown__item"
                classList={{ 'ew-dropdown__item--danger': item.danger }}
                disabled={item.disabled}
                onClick={() => select(item)}
              >
                <Show when={item.icon}>
                  <span class="ew-dropdown__icon">{item.icon}</span>
                </Show>
                <span class="ew-dropdown__label">{item.label}</span>
              </button>
            </li>
          )
        }
      </For>
    </ul>
  )

  return (
    <Popover
      content={content}
      title={undefined}
      trigger={local.trigger ?? 'click'}
      placement={local.placement ?? 'bottom'}
      open={open()}
      onOpenChange={setOpen}
      disabled={local.disabled}
      showArrow={false}
      class={cn('ew-dropdown-trigger', local.class)}
      popperClass="ew-dropdown-popper"
    >
      {local.children}
    </Popover>
  )
}
