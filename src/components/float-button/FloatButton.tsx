import { Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { Tooltip } from '../tooltip'
import { cn } from '../../utils/cn'

export interface FloatButtonProps {
  /** 按钮内容，不传时显示加号图标 */
  icon?: JSX.Element
  type?: 'default' | 'primary'
  shape?: 'circle' | 'square'
  /** 停靠在视口哪一侧 */
  placement?: 'right' | 'left'
  /** 距视口底部的距离 */
  bottom?: number
  /** 距视口左 / 右侧的距离 */
  offset?: number
  /** 悬浮提示，同时作为按钮的可访问名称 */
  description?: string
  onClick?: (event: MouseEvent) => void
  class?: string
  children?: JSX.Element
}

/** 悬浮按钮：fixed 定位 + 可选 Tooltip，内部复用 Button */
export function FloatButton(props: FloatButtonProps) {
  const [local] = splitProps(props, [
    'icon',
    'type',
    'shape',
    'placement',
    'bottom',
    'offset',
    'description',
    'onClick',
    'class',
    'children',
  ])

  const placement = () => local.placement ?? 'right'

  const renderButton = () => (
    <Button
      variant={local.type === 'primary' ? 'primary' : 'default'}
      class={cn('ew-float-button__btn', `ew-float-button__btn--${local.shape ?? 'circle'}`)}
      aria-label={local.description}
      onClick={local.onClick}
    >
      {local.icon ?? local.children ?? <Icon name="plus" />}
    </Button>
  )

  return (
    <div
      class={cn('ew-float-button', local.class)}
      style={{
        bottom: `${local.bottom ?? 32}px`,
        right: placement() === 'right' ? `${local.offset ?? 32}px` : undefined,
        left: placement() === 'left' ? `${local.offset ?? 32}px` : undefined,
      }}
    >
      <Show when={local.description} fallback={renderButton()}>
        {description => (
          <Tooltip content={description()} placement={placement() === 'right' ? 'left' : 'right'}>
            {renderButton()}
          </Tooltip>
        )}
      </Show>
    </div>
  )
}
