import { For, Show, createSignal, onCleanup, onMount, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import { isBrowser } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon, type IconName } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { devWarn } from '../../utils/logger'

export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export interface NotificationConfig {
  title: JSX.Element | string
  description?: JSX.Element | string
  type?: NotificationType
  /** 自动关闭毫秒数，0 表示只能手动关闭，默认 4500 / Auto-close delay in ms; 0 means manual close only, defaults to 4500 */
  duration?: number
  actions?: JSX.Element
  /** 业务 key，重复 key 覆盖旧通知 / Business key; a repeated key replaces the previous notification */
  key?: string
}

interface NotificationItem extends NotificationConfig {
  id: string
}

const TYPE_ICONS: Record<NotificationType, IconName> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
}

const DEFAULT_DURATION = 4500

const [items, setItems] = createSignal<NotificationItem[]>([])
let sequence = 0
let hostCount = 0

const remove = (id: string) => setItems(list => list.filter(item => item.id !== id))

/** 命令式通知 API，需在应用根节点挂载一次 <Notifications /> / Imperative notification API; mount <Notifications /> once at the app root */
export const notification = {
  open(config: NotificationConfig): string {
    if (hostCount === 0 && isBrowser) {
      devWarn('<Notifications /> is not mounted, notifications will be dropped')
    }
    const id = config.key ?? `notification-${++sequence}`
    setItems(list => [...list.filter(item => item.id !== id), { ...config, id }])
    return id
  },
  close(key: string) {
    remove(key)
  },
  destroy() {
    setItems([])
  },
}

function NotificationCard(props: { item: NotificationItem }) {
  const t = useLocale()
  let timer: number | undefined

  const start = () => {
    const duration = props.item.duration ?? DEFAULT_DURATION
    if (duration <= 0) return
    timer = window.setTimeout(() => remove(props.item.id), duration)
  }

  const stop = () => {
    if (timer) window.clearTimeout(timer)
    timer = undefined
  }

  onMount(start)
  onCleanup(stop)

  return (
    <div
      class={cn('ew-notification', `ew-notification--${props.item.type ?? 'info'}`)}
      role="alert"
      onMouseEnter={stop}
      onMouseLeave={start}
    >
      <div class="ew-notification__icon">
        <Icon name={TYPE_ICONS[props.item.type ?? 'info']} size={20} />
      </div>
      <div class="ew-notification__body">
        <div class="ew-notification__title">{props.item.title}</div>
        <Show when={props.item.description}>
          <div class="ew-notification__description">{props.item.description}</div>
        </Show>
        <Show when={props.item.actions}>
          <div class="ew-notification__actions">{props.item.actions}</div>
        </Show>
      </div>
      <Button
        size="sm"
        variant="ghost"
        class="ew-notification__close"
        aria-label={t.notification.close}
        onClick={() => remove(props.item.id)}
      >
        <Icon name="close" size="xs" />
      </Button>
    </div>
  )
}

export interface NotificationsProps {
  class?: string
}

/** 通知宿主：右上角卡片堆叠，重复 key 覆盖 / Notification host: stacked cards in the top-right corner, repeated keys replace earlier ones */
export function Notifications(props: NotificationsProps) {
  onMount(() => {
    hostCount += 1
  })
  onCleanup(() => {
    hostCount -= 1
  })

  return (
    <Portal>
      <div class={cn('ew-notifications', props.class)}>
        <For each={items()}>{item => <NotificationCard item={item} />}</For>
      </div>
    </Portal>
  )
}
