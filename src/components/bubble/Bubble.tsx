import { Show, createEffect, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type BubbleRole = 'user' | 'assistant' | 'system'
export type BubblePlacement = 'start' | 'end'
export type BubbleVariant = 'filled' | 'outlined' | 'shadow' | 'borderless'
export type BubbleShape = 'default' | 'round' | 'corner'

export interface BubbleTypingConfig {
  /** 每次追加的字符数，默认 1 */
  step?: number
  /** 追加间隔（毫秒），默认 30 */
  interval?: number
}

export interface BubbleProps {
  /** 消息内容，loading 时可省略 */
  content?: string | JSX.Element
  /** 消息角色，user 默认右对齐，其余左对齐 */
  role?: BubbleRole
  placement?: BubblePlacement
  variant?: BubbleVariant
  shape?: BubbleShape
  avatar?: JSX.Element
  header?: JSX.Element
  footer?: JSX.Element
  /** 生成中：渲染三点动画并隐藏内容 */
  loading?: boolean
  /** 逐字输出，仅对字符串内容生效 */
  typing?: boolean | BubbleTypingConfig
  /** 自定义字符串内容的渲染（如 Markdown / 代码高亮） */
  contentRender?: (content: string) => JSX.Element
  /** 悬停显示复制按钮 */
  copyable?: boolean
  onCopy?: (text: string) => void
  class?: string
}

/** 对话气泡：头像 + 头部 + 内容 + 底部操作 */
export function Bubble(props: BubbleProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'content',
    'role',
    'placement',
    'variant',
    'shape',
    'avatar',
    'header',
    'footer',
    'loading',
    'typing',
    'contentRender',
    'copyable',
    'onCopy',
    'class',
  ])

  const [visible, setVisible] = createSignal(0)
  const [copied, setCopied] = createSignal(false)
  let copyTimer: number | undefined

  const text = () => (typeof local.content === 'string' ? local.content : '')
  const isText = () => typeof local.content === 'string'
  const placement = () => local.placement ?? (local.role === 'user' ? 'end' : 'start')

  // 逐字输出：偏好减少动效时直接展示全文
  createEffect(() => {
    const typing = local.typing
    const value = text()
    if (!typing || !value) {
      setVisible(value.length)
      return
    }
    const { step = 1, interval = 30 } = typing === true ? {} : typing
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setVisible(value.length)
      return
    }

    let cursor = 0
    setVisible(0)
    const timer = window.setInterval(() => {
      cursor = Math.min(value.length, cursor + step)
      setVisible(cursor)
      if (cursor >= value.length) window.clearInterval(timer)
    }, interval)
    onCleanup(() => window.clearInterval(timer))
  })

  onCleanup(() => {
    if (copyTimer) window.clearTimeout(copyTimer)
  })

  const shownText = () => {
    const value = text()
    const slice = local.typing ? value.slice(0, visible()) : value
    return local.contentRender ? local.contentRender(slice) : slice
  }

  const copy = async () => {
    const value = text()
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // 浏览器拒绝剪贴板权限时静默失败，不打断对话
      return
    }
    local.onCopy?.(value)
    setCopied(true)
    if (copyTimer) window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      class={cn(
        'ew-bubble',
        `ew-bubble--${placement()}`,
        `ew-bubble--${local.variant ?? 'filled'}`,
        `ew-bubble--${local.shape ?? 'default'}`,
        local.role === 'user' && 'ew-bubble--user',
        local.class,
      )}
      data-role={local.role ?? 'assistant'}
    >
      <Show when={local.avatar}>
        <div class="ew-bubble__avatar">{local.avatar}</div>
      </Show>
      <div class="ew-bubble__body">
        <Show when={local.header}>
          <div class="ew-bubble__header">{local.header}</div>
        </Show>
        <Show
          when={local.loading}
          fallback={
            <div class="ew-bubble__content" classList={{ 'ew-bubble__content--rich': !isText() }}>
              {shownText()}
            </div>
          }
        >
          <div class="ew-bubble__content ew-bubble__loading" role="status" aria-label={t.bubble.loading}>
            <span class="ew-bubble__dot" />
            <span class="ew-bubble__dot" />
            <span class="ew-bubble__dot" />
          </div>
        </Show>
        <Show when={local.footer || local.copyable}>
          <div class="ew-bubble__footer">
            <Show when={local.footer}>
              <div class="ew-bubble__footer-content">{local.footer}</div>
            </Show>
            <Show when={local.copyable}>
              <Button
                size="sm"
                variant="ghost"
                class="ew-bubble__copy"
                aria-label={copied() ? t.bubble.copied : t.bubble.copy}
                onClick={copy}
              >
                <Icon name={copied() ? 'check' : 'copy'} size="xs" />
              </Button>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  )
}
