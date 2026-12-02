import { Show, splitProps, type JSX } from 'solid-js'
import { Tooltip } from '../tooltip'
import type { TooltipPlacement, TooltipTrigger } from '@ew-color-picker/tooltip'
import { cn } from '../../utils/cn'

export interface PopoverProps {
  /** 浮层内容（JSX 或文本） / Popup content (JSX or text) */
  content: JSX.Element | string
  title?: JSX.Element | string
  trigger?: TooltipTrigger | TooltipTrigger[]
  placement?: TooltipPlacement
  /** 受控显示 / Controlled visibility */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  showArrow?: boolean
  class?: string
  popperClass?: string
  children: JSX.Element
}

/** 气泡卡片：复用 Tooltip（@ew-color-picker/tooltip）的定位与显示逻辑，内容换成卡片 / Popover card: reuses Tooltip (@ew-color-picker/tooltip) positioning and visibility logic, with a card as the content */
export function Popover(props: PopoverProps) {
  const [local] = splitProps(props, [
    'content',
    'title',
    'trigger',
    'placement',
    'open',
    'onOpenChange',
    'disabled',
    'showArrow',
    'class',
    'popperClass',
    'children',
  ])

  const content = (
    <div class="ew-popover">
      <Show when={local.title}>
        <div class="ew-popover__title">{local.title}</div>
      </Show>
      <div class="ew-popover__content">{local.content}</div>
    </div>
  )

  return (
    <Tooltip
      content={content}
      trigger={local.trigger ?? 'click'}
      placement={local.placement ?? 'top'}
      visible={local.open}
      onVisibleChange={visible => local.onOpenChange?.(visible)}
      disabled={local.disabled}
      showArrow={local.showArrow}
      enterable
      offset={10}
      class={cn('ew-popover-trigger', local.class)}
      popperClass={cn('ew-popover-popper', local.popperClass)}
    >
      {local.children}
    </Tooltip>
  )
}
