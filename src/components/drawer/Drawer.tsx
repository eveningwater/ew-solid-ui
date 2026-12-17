import { Show, createUniqueId, splitProps, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { useModal } from '../../headless/useModal'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface DrawerProps {
  open: boolean
  /**
   * 标题：支持节点，可放图标或带计数的富文本
   * Title: accepts a node, so icons or rich text with counts also work
   */
  title?: JSX.Element
  placement?: 'right' | 'left' | 'top' | 'bottom'
  /** 面板宽度（left/right）或高度（top/bottom），默认 360px / Panel width (left/right) or height (top/bottom); defaults to 360px */
  size?: string
  onClose: () => void
  footer?: JSX.Element
  /** 点击遮罩关闭，默认 true / Close on mask click; defaults to true */
  closeOnMask?: boolean
  /** Esc 关闭，默认 true / Close on Esc; defaults to true */
  closeOnEsc?: boolean
  showClose?: boolean
  class?: string
  children: JSX.Element
}

/** 抽屉：复用 useModal 的 Esc / 遮罩 / 滚动锁定与焦点还原，四向滑入 / Drawer: reuses useModal for Esc, mask, scroll lock and focus restore, sliding in from four directions */
export function Drawer(props: DrawerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'open',
    'title',
    'placement',
    'size',
    'onClose',
    'footer',
    'closeOnMask',
    'closeOnEsc',
    'showClose',
    'class',
    'children',
  ])

  const titleId = `ew-drawer-title-${createUniqueId()}`
  const modal = useModal({
    open: () => local.open,
    onClose: () => local.onClose(),
    closeOnEsc: local.closeOnEsc,
    closeOnMask: local.closeOnMask,
  })

  const placement = () => local.placement ?? 'right'
  const sizeStyle = () => {
    const size = local.size ?? '360px'
    return placement() === 'left' || placement() === 'right'
      ? { width: size }
      : { height: size }
  }

  return (
    <Show when={local.open}>
      <Portal>
        <div class="ew-drawer-overlay" {...modal.getOverlayProps()}>
          <aside
            class={cn('ew-drawer', `ew-drawer--${placement()}`, local.class)}
            style={sizeStyle()}
            aria-labelledby={local.title ? titleId : undefined}
            {...modal.getDialogProps()}
          >
            <div class="ew-drawer__header">
              <h3 class="ew-drawer__title" id={titleId}>
                {local.title}
              </h3>
              <Show when={local.showClose !== false}>
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-drawer__close"
                  aria-label={t.modal.close}
                  onClick={() => local.onClose()}
                >
                  <Icon name="close" size="sm" />
                </Button>
              </Show>
            </div>
            <div class="ew-drawer__body">{local.children}</div>
            <Show when={local.footer}>
              <div class="ew-drawer__footer">{local.footer}</div>
            </Show>
          </aside>
        </div>
      </Portal>
    </Show>
  )
}
