import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Tooltip } from '../tooltip'
import type { TooltipPlacement } from '@ew-color-picker/tooltip'
import { cn } from '../../utils/cn'

export interface DropdownItem {
  key: string
  label: JSX.Element | string
  icon?: JSX.Element
  disabled?: boolean
  danger?: boolean
  /** 渲染为分割线（此时忽略其它字段） / Render as a divider (all other fields are ignored) */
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

/** 下拉菜单：Popover 承载浮层与定位，菜单项为 role=menuitem / Dropdown menu: Popover hosts the layer and positioning, and items use role=menuitem */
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
              <Button
                variant="text"
                role="menuitem"
                class={cn('ew-dropdown__item', item.danger && 'ew-dropdown__item--danger')}
                disabled={item.disabled}
                onClick={() => select(item)}
              >
                <Show when={item.icon}>
                  <span class="ew-dropdown__icon">{item.icon}</span>
                </Show>
                <span class="ew-dropdown__label">{item.label}</span>
              </Button>
            </li>
          )
        }
      </For>
    </ul>
  )

  return (
    <Tooltip
      content={content}
      trigger={local.trigger ?? 'click'}
      placement={local.placement ?? 'bottom'}
      visible={open()}
      onVisibleChange={setOpen}
      disabled={local.disabled}
      showArrow={false}
      enterable
      class={cn('ew-dropdown-trigger', local.class)}
      popperClass="ew-dropdown-popper"
    >
      {local.children}
    </Tooltip>
  )
}
