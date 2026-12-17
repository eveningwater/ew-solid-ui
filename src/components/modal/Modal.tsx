import { Show, createUniqueId, splitProps, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { useModal } from '../../headless/useModal'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface ModalProps {
  open: boolean
  /**
   * 标题：支持节点，可放图标或带计数的富文本
   * Title: accepts a node, so icons or rich text with counts also work
   */
  title?: JSX.Element
  /** 宽版弹窗 / Wide dialog */
  wide?: boolean
  onClose: () => void
  children: JSX.Element
  footer?: JSX.Element
  /** 点击遮罩关闭，默认 true / Close on overlay click, defaults to true */
  closeOnMask?: boolean
  /** Esc 关闭，默认 true / Close on Esc, defaults to true */
  closeOnEsc?: boolean
  /** 是否显示右上角关闭按钮，默认 true / Show the close button in the top-right corner, defaults to true */
  showClose?: boolean
  class?: string
}

/** 弹窗：Portal 挂到 body，支持 Esc / 遮罩关闭、滚动锁定与焦点还原 / Dialog: portalled into body, supporting Esc / overlay close, scroll lock and focus restore */
export function Modal(props: ModalProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'open',
    'title',
    'wide',
    'onClose',
    'children',
    'footer',
    'closeOnMask',
    'closeOnEsc',
    'showClose',
    'class',
  ])

  const titleId = `ew-modal-title-${createUniqueId()}`
  const modal = useModal({
    open: () => local.open,
    onClose: () => local.onClose(),
    closeOnEsc: local.closeOnEsc,
    closeOnMask: local.closeOnMask,
  })

  return (
    <Show when={local.open}>
      <Portal>
        <div class="ew-modal-overlay" {...modal.getOverlayProps()}>
          <div
            class={cn('ew-modal', local.wide && 'ew-modal--wide', local.class)}
            aria-labelledby={local.title ? titleId : undefined}
            {...modal.getDialogProps()}
          >
            <div class="ew-modal__header">
              <h3 class="ew-modal__title" id={titleId}>
                {local.title}
              </h3>
              <Show when={local.showClose !== false}>
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-modal__close"
                  aria-label={t.modal.close}
                  onClick={() => local.onClose()}
                >
                  <Icon name="close" size="sm" />
                </Button>
              </Show>
            </div>
            <div class="ew-modal__body">{local.children}</div>
            <Show when={local.footer}>
              <div class="ew-modal__footer">{local.footer}</div>
            </Show>
          </div>
        </div>
      </Portal>
    </Show>
  )
}
