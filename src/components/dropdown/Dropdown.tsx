import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Tooltip } from '../tooltip'
import type { TooltipPlacement, TooltipVirtualElement } from '@ew-color-picker/tooltip'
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
  /** 受控展开状态；传入后由使用方维护 / Controlled open state; once provided the caller owns it */
  open?: boolean
  /** 展开状态变化回调 / Open state change handler */
  onOpenChange?: (open: boolean) => void
  /**
   * 虚拟锚点：传入后不再渲染可见触发器、也不再绑定触发事件，菜单按 getBoundingClientRect 定位。
   * Virtual anchor: no visible trigger or trigger events are kept, and the menu is positioned by getBoundingClientRect.
   */
  virtualRef?: TooltipVirtualElement | HTMLElement
  class?: string
  /** 触发元素；虚拟触发时可省略 / Trigger element; optional when virtual triggering */
  children?: JSX.Element
}

/** 下拉菜单：复用 Tooltip 承载浮层与定位，菜单项为 role=menuitem / Dropdown menu: reuses Tooltip for the layer and positioning, and items use role=menuitem */
export function Dropdown(props: DropdownProps) {
  const [local] = splitProps(props, [
    'items',
    'onSelect',
    'trigger',
    'placement',
    'disabled',
    'open',
    'onOpenChange',
    'virtualRef',
    'class',
    'children',
  ])
  const [innerOpen, setInnerOpen] = createSignal(false)
  const isOpen = () => local.open ?? innerOpen()

  const setOpen = (next: boolean) => {
    if (local.open === undefined) setInnerOpen(next)
    local.onOpenChange?.(next)
  }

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
      visible={isOpen()}
      onVisibleChange={setOpen}
      disabled={local.disabled}
      enterable
      options={{
        // 上游箭头默认贴边 5px，小于菜单卡片 8px 圆角，贴边时箭头会露出完整菱形；
        // 这里把安全距离加到 16px，保证箭头根部始终落在卡片直边上。
        // Upstream clamps the arrow 5px from the edge, inside the card's 8px radius; a larger
        // safe distance keeps the arrow base on the straight edge instead of the rounded corner.
        arrowOffset: 16,
        virtualTriggering: Boolean(local.virtualRef),
        virtualRef: local.virtualRef,
      }}
      class={cn(
        'ew-dropdown-trigger',
        local.virtualRef && 'ew-dropdown-trigger--virtual',
        local.class,
      )}
      popperClass="ew-dropdown-popper"
    >
      {local.children}
    </Tooltip>
  )
}
