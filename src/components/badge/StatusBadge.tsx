import { Show, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export type BadgeTone = 'default' | 'muted' | 'primary' | 'danger' | 'success' | 'warning'

export interface StatusBadgeProps {
  /** 徽章文案 / Badge text */
  label?: string
  /** 语义色调 / Semantic tone */
  tone?: BadgeTone
  class?: string
  children?: JSX.Element
}

/** 通用状态徽章：只表达色调语义，不绑定任何业务状态值 / Generic status badge: expresses tone semantics only and binds no business status value */
export function StatusBadge(props: StatusBadgeProps) {
  const content = () => props.label ?? props.children

  return (
    <Show when={content() !== undefined}>
      <span class={cn('ew-badge', `ew-badge--${props.tone ?? 'muted'}`, props.class)}>
        {content()}
      </span>
    </Show>
  )
}

/** StatusBadge 的短别名 / Short alias for StatusBadge */
export const Badge = StatusBadge
export type BadgeProps = StatusBadgeProps
