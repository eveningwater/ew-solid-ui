import { Show, splitProps, type JSX } from 'solid-js'
import { Icon, type IconName } from '../icon'
import { cn } from '../../utils/cn'

export type ResultStatus = 'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500'

export interface ResultProps {
  status?: ResultStatus
  title?: JSX.Element | string
  subTitle?: JSX.Element | string
  /** 操作区，例如「返回首页」按钮 / Action area, e.g. a "back to home" button */
  extra?: JSX.Element
  /** 自定义图标，优先级高于 status / Custom icon; takes precedence over status */
  icon?: JSX.Element
  class?: string
  /** 下方补充内容 / Supplementary content rendered below */
  children?: JSX.Element
}

const STATUS_ICONS: Record<string, IconName> = {
  success: 'success',
  error: 'error',
  info: 'info',
  warning: 'warning',
}

/** 结果页：语义图标或状态码 + 标题 / 描述 / 操作区 / Result page: semantic icon or status code with title, description and actions */
export function Result(props: ResultProps) {
  const [local] = splitProps(props, [
    'status',
    'title',
    'subTitle',
    'extra',
    'icon',
    'class',
    'children',
  ])
  const status = () => local.status ?? 'info'
  const iconName = () => STATUS_ICONS[status()]

  return (
    <div class={cn('ew-result', `ew-result--${status()}`, local.class)}>
      <Show
        when={local.icon}
        fallback={
          <Show
            when={iconName()}
            fallback={<div class="ew-result__code">{status()}</div>}
          >
            {name => (
              <div class="ew-result__icon">
                <Icon name={name()} size={56} strokeWidth={1.5} />
              </div>
            )}
          </Show>
        }
      >
        <div class="ew-result__icon">{local.icon}</div>
      </Show>
      <Show when={local.title}>
        <div class="ew-result__title">{local.title}</div>
      </Show>
      <Show when={local.subTitle}>
        <div class="ew-result__subtitle">{local.subTitle}</div>
      </Show>
      <Show when={local.extra}>
        <div class="ew-result__extra">{local.extra}</div>
      </Show>
      <Show when={local.children}>
        <div class="ew-result__content">{local.children}</div>
      </Show>
    </div>
  )
}
