import { onCleanup, onMount, createSignal } from 'solid-js'
import { Portal } from 'solid-js/web'
import ewMessage, { type Message } from 'ew-message'
import { isBrowser } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { canUseDOM } from '../../utils/dom'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: number
  type: ToastType
  text: string
}

export interface ToastsProps {
  class?: string
}

const DEFAULT_DURATION = 3200

const [items, setItems] = createSignal<ToastItem[]>([])
const records = new Map<number, Message>()
let sequence = 0
let containerEl: HTMLElement | null = null
let fallbackEl: HTMLElement | null = null

/** 只读的 toast 列表，供自定义宿主使用 */
export const toastItems = items

const getContainer = (): HTMLElement | undefined => {
  if (containerEl) return containerEl
  if (!canUseDOM) return undefined
  if (!fallbackEl) {
    fallbackEl = document.createElement('div')
    fallbackEl.className = 'ew-toaster'
    document.body.appendChild(fallbackEl)
  }
  return fallbackEl
}

const removeItem = (id: number) => {
  records.delete(id)
  setItems(list => list.filter(item => item.id !== id))
}

/** 移除指定 toast */
export function dismissToast(id: number): void {
  const message = records.get(id)
  if (message) {
    void message.destroy()
    return
  }
  removeItem(id)
}

/** 清空全部 toast */
export function clearToasts(): void {
  records.forEach(message => {
    void message.destroy()
  })
  records.clear()
  setItems([])
}

/** 推入一条 toast（内容按纯文本处理，不会解析 HTML） */
export function pushToast(type: ToastType, text: string, duration = DEFAULT_DURATION): number {
  const id = ++sequence
  setItems(list => [...list, { id, type, text }])

  if (!isBrowser) return id

  const message = ewMessage({
    content: text,
    type,
    duration,
    container: getContainer(),
    position: 'top',
    offset: 16,
    gap: 10,
    maxCount: 5,
    zIndex: 1100,
    clickToClose: true,
    pauseOnHover: true,
    showClose: false,
    prefix: 'ew-',
    startClassName: ['fadeIn'],
    removeClassName: ['fadeOut'],
    onClose: () => removeItem(id),
  })
  records.set(id, message)
  return id
}

/** 命令式提示 API */
export const toast = {
  success: (text: string) => pushToast('success', text),
  error: (text: string) => pushToast('error', text),
  info: (text: string) => pushToast('info', text),
  warning: (text: string) => pushToast('warning', text),
  dismiss: dismissToast,
  clear: clearToasts,
}

/** 全局 Toast 宿主，在应用根节点挂载一次；消息 DOM 由 ew-message 注入 */
export function Toasts(props: ToastsProps) {
  let el: HTMLDivElement | undefined

  onMount(() => {
    containerEl = el ?? null
  })

  onCleanup(() => {
    if (containerEl === el) containerEl = null
    clearToasts()
  })

  return (
    <Portal>
      <div
        class={cn('ew-toaster', props.class)}
        ref={node => {
          el = node
        }}
      />
    </Portal>
  )
}
