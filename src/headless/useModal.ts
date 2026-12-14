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

/**
 * 弹层层级栈：后打开的弹层在栈顶，只有栈顶响应 Esc 与 Tab 循环，
 * 避免抽屉与确认框同时关闭。
 * Modal layer stack: the last opened layer sits on top; only the top layer reacts to Esc and traps Tab,
 * so a drawer and a confirm dialog never close together.
 */
const layerStack: symbol[] = []

const pushLayer = (id: symbol) => {
  layerStack.push(id)
}

const popLayer = (id: symbol) => {
  const index = layerStack.lastIndexOf(id)
  if (index !== -1) layerStack.splice(index, 1)
}

const isTopLayer = (id: symbol) => layerStack[layerStack.length - 1] === id

const focusableIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))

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
  const layerId = Symbol('ew-modal-layer')

  const closeOnEsc = () => options.closeOnEsc !== false
  const closeOnMask = () => options.closeOnMask !== false
  const lockScroll = () => options.lockScroll !== false

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!options.open() || !isTopLayer(layerId)) return
      if (event.key === 'Escape') {
        if (!closeOnEsc()) return
        options.onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogEl) return
      const nodes = focusableIn(dialogEl)
      if (nodes.length === 0) {
        event.preventDefault()
        dialogEl.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      const outside = !dialogEl.contains(active)
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault()
        first.focus()
      }
    }
    on(document, 'keydown', onKeyDown as EventListener)
    onCleanup(() => off(document, 'keydown', onKeyDown as EventListener))
  })

  createEffect(() => {
    if (!options.open()) return
    pushLayer(layerId)
    const body = document.body
    const previousOverflow = body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null

    if (lockScroll()) body.style.overflow = 'hidden'
    queueMicrotask(() => {
      const target = dialogEl?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? dialogEl
      target?.focus()
    })

    onCleanup(() => {
      popLayer(layerId)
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
