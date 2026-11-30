import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type TagTone = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export interface TagProps {
  tone?: TagTone
  size?: 'sm' | 'md'
  /** 可关闭 */
  closable?: boolean
  onClose?: () => void
  /** 可选中（CheckableTag 语义） */
  checkable?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
  class?: string
  children?: JSX.Element
}

/** 标签：语义色、尺寸、可关闭与可选中 */
export function Tag(props: TagProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'tone',
    'size',
    'closable',
    'onClose',
    'checkable',
    'checked',
    'onChange',
    'class',
    'children',
  ])
  const [visible, setVisible] = createSignal(true)

  const close = () => {
    setVisible(false)
    local.onClose?.()
  }

  const onActivate = () => {
    if (!local.checkable) return
    local.onChange?.(!local.checked)
  }

  return (
    <Show when={visible()}>
      <span
        class={cn(
          'ew-tag',
          local.tone && local.tone !== 'default' && `ew-tag--${local.tone}`,
          local.size === 'sm' && 'ew-tag--sm',
          local.checkable && 'ew-tag--checkable',
          local.checkable && local.checked && 'ew-tag--checked',
          local.class,
        )}
        role={local.checkable ? 'checkbox' : undefined}
        aria-checked={local.checkable ? !!local.checked : undefined}
        tabindex={local.checkable ? 0 : undefined}
        onClick={local.checkable ? onActivate : undefined}
        onKeyDown={event => {
          if (!local.checkable) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onActivate()
          }
        }}
      >
        <span class="ew-tag__content">{local.children}</span>
        <Show when={local.closable}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-tag__close"
            aria-label={t.tag.close}
            onClick={event => {
              event.stopPropagation()
              close()
            }}
          >
            <Icon name="close" size="xs" />
          </Button>
        </Show>
      </span>
    </Show>
  )
}
