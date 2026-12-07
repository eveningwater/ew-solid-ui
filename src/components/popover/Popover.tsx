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
  /** 宿主 span 的类名，与 class 等价但语义更明确，推荐用于布局覆盖 / Class name for the host span; same as class but named for layout overrides */
  hostClass?: string
  /** 宿主 span 的内联样式，例如自定义触发器的盒子行为 / Inline styles for the host span, e.g. custom box behaviour for the trigger */
  hostStyle?: JSX.CSSProperties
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
    'hostClass',
    'hostStyle',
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
      hostClass={local.hostClass}
      hostStyle={local.hostStyle}
      popperClass={cn('ew-popover-popper', local.popperClass)}
    >
      {local.children}
    </Tooltip>
  )
}
