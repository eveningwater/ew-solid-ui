import { createEffect, onCleanup, onMount, type Accessor } from 'solid-js'
import { off, on } from '@ew-color-picker/utils'

export interface UseModalOptions {
  open: Accessor<boolean>
  onClose: () => void
  /** Esc 关闭，默认 true */
  closeOnEsc?: boolean
  /** 点击遮罩关闭，默认 true */
  closeOnMask?: boolean
  /** 打开时锁定 body 滚动，默认 true */
  lockScroll?: boolean
}

export interface ModalOverlayProps {
  onClick: (event: MouseEvent) => void
}

export interface ModalDialogProps {
  ref: (el: HTMLElement) => void
  role: 'dialog'
  'aria-modal': 'true'
  tabindex: number
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export interface UseModalReturn {
  getOverlayProps: () => ModalOverlayProps
  getDialogProps: () => ModalDialogProps
}

/**
 * 弹窗行为：Esc 关闭、点击遮罩关闭、锁定滚动、打开时聚焦、关闭后还原焦点。
 * 只返回 props，不渲染任何 DOM。
 */
export function useModal(options: UseModalOptions): UseModalReturn {
  let dialogEl: HTMLElement | undefined

  const closeOnEsc = () => options.closeOnEsc !== false
  const closeOnMask = () => options.closeOnMask !== false
  const lockScroll = () => options.lockScroll !== false

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !options.open() || !closeOnEsc()) return
      options.onClose()
    }
    on(document, 'keydown', onKeyDown as EventListener)
    onCleanup(() => off(document, 'keydown', onKeyDown as EventListener))
  })

  createEffect(() => {
    if (!options.open()) return
    const body = document.body
    const previousOverflow = body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null

    if (lockScroll()) body.style.overflow = 'hidden'
    queueMicrotask(() => {
      const target = dialogEl?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? dialogEl
      target?.focus()
    })

    onCleanup(() => {
      if (lockScroll()) body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    })
  })

  const getOverlayProps = (): ModalOverlayProps => ({
    onClick: (event: MouseEvent) => {
      if (!closeOnMask()) return
      if (event.target !== event.currentTarget) return
      options.onClose()
    },
  })

  const getDialogProps = (): ModalDialogProps => ({
    ref: (el: HTMLElement) => {
      dialogEl = el
    },
    role: 'dialog',
    'aria-modal': 'true',
    tabindex: -1,
  })

  return { getOverlayProps, getDialogProps }
}
