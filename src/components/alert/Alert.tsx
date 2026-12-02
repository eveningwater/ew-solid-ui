import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type AlertType = 'info' | 'success' | 'warning' | 'error'

export interface AlertProps {
  type?: AlertType
  message: JSX.Element | string
  description?: JSX.Element | string
  /** 是否显示类型图标，默认 true / Whether to show the type icon, defaults to true */
  showIcon?: boolean
  closable?: boolean
  onClose?: () => void
  /** 右侧操作区 / Action area on the right */
  action?: JSX.Element
  class?: string
}

const ICONS: Record<AlertType, 'info' | 'success' | 'warning' | 'error'> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
}

/** 提示条：类型图标、标题/描述、关闭与右侧操作 / Alert: type icon, title/description, close button and right-side action */
export function Alert(props: AlertProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'type',
    'message',
    'description',
    'showIcon',
    'closable',
    'onClose',
    'action',
    'class',
  ])
  const [visible, setVisible] = createSignal(true)

  const close = () => {
    setVisible(false)
    local.onClose?.()
  }

  return (
    <Show when={visible()}>
      <div
        class={cn('ew-alert', `ew-alert--${local.type ?? 'info'}`, local.class)}
        role="alert"
      >
        <Show when={local.showIcon !== false}>
          <span class="ew-alert__icon">
            <Icon name={ICONS[local.type ?? 'info']} size="md" />
          </span>
        </Show>
        <div class="ew-alert__body">
          <div class="ew-alert__message">{local.message}</div>
          <Show when={local.description !== undefined}>
            <div class="ew-alert__description">{local.description}</div>
          </Show>
        </div>
        <Show when={local.action}>
          <div class="ew-alert__action">{local.action}</div>
        </Show>
        <Show when={local.closable}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-alert__close"
            aria-label={t.alert.close}
            onClick={close}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>
    </Show>
  )
}
