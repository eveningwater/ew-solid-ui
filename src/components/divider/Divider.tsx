import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface DividerProps {
  direction?: 'horizontal' | 'vertical'
  dashed?: boolean
  /** 横向分隔线的文案 / Text label of the horizontal divider */
  label?: JSX.Element | string
  labelPosition?: 'left' | 'center' | 'right'
  class?: string
}

/** 分割线：横向/纵向、虚线、带文案（左/中/右） / Divider: horizontal or vertical, dashed, with an optional label (left / center / right) */
export function Divider(props: DividerProps) {
  const [local] = splitProps(props, ['direction', 'dashed', 'label', 'labelPosition', 'class'])
  const vertical = () => local.direction === 'vertical'

  return (
    <div
      class={cn(
        'ew-divider',
        vertical() ? 'ew-divider--vertical' : 'ew-divider--horizontal',
        local.dashed && 'ew-divider--dashed',
        !vertical() && local.label !== undefined && 'ew-divider--with-text',
        !vertical() && `ew-divider--label-${local.labelPosition ?? 'center'}`,
        local.class,
      )}
      role="separator"
      aria-orientation={vertical() ? 'vertical' : 'horizontal'}
    >
      <Show when={!vertical() && local.label !== undefined}>
        <span class="ew-divider__label">{local.label}</span>
      </Show>
    </div>
  )
}
