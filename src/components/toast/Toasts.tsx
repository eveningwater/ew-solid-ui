import { onCleanup, onMount, createEffect, createSignal } from 'solid-js'
import { Portal } from 'solid-js/web'
import ewMessage, { type Message, type ewMessageOption } from 'ew-message'
import { isBrowser } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { canUseDOM } from '../../utils/dom'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: number
  type: ToastType
  text: string
}

/**
 * 透传给 ew-message 的选项；content / type / container / prefix / onClose 由组件接管。
 * 例如 duration / position / offset / gap / maxCount / zIndex / html / center /
 * showClose / showTypeIcon / typeIcon / closeIcon / maxDuration / clickToClose /
 * pauseOnHover / startClassName / removeClassName / onShow。
 * Options forwarded to ew-message; content, type, container, prefix and onClose are managed here.
 */
export type ToastRawOptions = Omit<
  ewMessageOption,
  'content' | 'type' | 'container' | 'prefix' | 'onClose'
>

export interface ToastsProps {
  class?: string
  /** 全局默认选项，透传给 ew-message，单条 toast 可覆盖 / Global defaults forwarded to ew-message; a single toast can override them */
  options?: ToastRawOptions
}

const DEFAULT_DURATION = 3200

/** 与旧实现保持一致的默认选项 / Defaults kept identical to the previous implementation */
const DEFAULT_OPTIONS = {
  position: 'top',
  offset: 16,
  gap: 10,
  maxCount: 5,
  zIndex: 1100,
  clickToClose: true,
  pauseOnHover: true,
  showClose: false,
  startClassName: ['fadeIn'],
  removeClassName: ['fadeOut'],
} satisfies ewMessageOption

/** 由 <Toasts options> 写入的全局默认值 / Global defaults written by <Toasts options> */
let globalOptions: ToastRawOptions = {}

const [items, setItems] = createSignal<ToastItem[]>([])
const records = new Map<number, Message>()
let sequence = 0
let containerEl: HTMLElement | null = null
let fallbackEl: HTMLElement | null = null

/** 只读的 toast 列表，供自定义宿主使用 / Read-only toast list for custom hosts */
export const toastItems = items

const getContainer = (): HTMLElement | undefined => {
  if (containerEl) return containerEl
  if (!canUseDOM()) return undefined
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

/** 移除指定 toast / Remove the toast with the given id */
export function dismissToast(id: number): void {
  const message = records.get(id)
  if (message) {
    void message.destroy()
    return
  }
  removeItem(id)
}

/** 清空全部 toast / Dismiss every toast */
export function clearToasts(): void {
  records.forEach(message => {
    void message.destroy()
  })
  records.clear()
  setItems([])
}

/**
 * 推入一条 toast（内容按纯文本处理，不会解析 HTML）
 * Push a toast (the content is treated as plain text and never parsed as HTML)
 * 第三参数支持透传 ew-message 选项，也兼容旧的 duration 数字写法。
 * The third argument accepts ew-message options and still supports the old numeric duration form.
 */
export function pushToast(
  type: ToastType,
  text: string,
  options?: ToastRawOptions | number,
): number {
  const id = ++sequence
  setItems(list => [...list, { id, type, text }])

  if (!isBrowser) return id

  const extra = typeof options === 'number' ? { duration: options } : options
  const merged: ToastRawOptions = { ...globalOptions, ...extra }

  const message = ewMessage({
    ...DEFAULT_OPTIONS,
    ...merged,
    content: text,
    type,
    duration: merged.duration ?? DEFAULT_DURATION,
    container: getContainer(),
    prefix: 'ew-',
    onClose: () => removeItem(id),
  })
  records.set(id, message)
  return id
}

/** 命令式提示 API / Imperative toast API */
export const toast = {
  success: (text: string, options?: ToastRawOptions) => pushToast('success', text, options),
  error: (text: string, options?: ToastRawOptions) => pushToast('error', text, options),
  info: (text: string, options?: ToastRawOptions) => pushToast('info', text, options),
  warning: (text: string, options?: ToastRawOptions) => pushToast('warning', text, options),
  dismiss: dismissToast,
  clear: clearToasts,
}

/** 全局 Toast 宿主，在应用根节点挂载一次；消息 DOM 由 ew-message 注入 / Global Toast host mounted once at the app root; the message DOM is injected by ew-message */
export function Toasts(props: ToastsProps) {
  let el: HTMLDivElement | undefined

  // 宿主上的 options 作为之后所有 toast 的默认值 / Options on the host become defaults for every later toast
  createEffect(() => {
    globalOptions = props.options ?? {}
  })

  onMount(() => {
    containerEl = el ?? null
  })

  onCleanup(() => {
    if (containerEl === el) {
      containerEl = null
      globalOptions = {}
    }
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
