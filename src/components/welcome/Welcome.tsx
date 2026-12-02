import { Show, splitProps, type JSX } from 'solid-js'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface WelcomeProps {
  icon?: JSX.Element
  title?: JSX.Element | string
  description?: JSX.Element | string
  extra?: JSX.Element
  class?: string
}

/** 欢迎区：对话首页的图标 + 标题 + 描述 + 扩展区 / Welcome area: icon, title, description and an extra slot for the chat landing page */
export function Welcome(props: WelcomeProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['icon', 'title', 'description', 'extra', 'class'])

  return (
    <div class={cn('ew-welcome', local.class)}>
      <div class="ew-welcome__icon">{local.icon ?? <Icon name="spark" size={28} />}</div>
      <div class="ew-welcome__title">{local.title ?? t.welcome.title}</div>
      <div class="ew-welcome__description">{local.description ?? t.welcome.description}</div>
      <Show when={local.extra}>
        <div class="ew-welcome__extra">{local.extra}</div>
      </Show>
    </div>
  )
}
