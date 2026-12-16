import { createSignal, onCleanup } from 'solid-js'
import { copyText } from '@ew-color-picker/utils'
import { toast } from '../components/toast'
import { useLocale } from '../locale'

export interface UseCopyOptions {
  /** 复制成功后「已复制」状态的保持时长，默认 1600ms */
  duration?: number
  /** 复制成功回调，例如轻提示 */
  onCopied?: (text: string) => void
  /**
   * 内置成功提示：true 用语言包文案弹 toast，也可传 `{ message }` 自定义；
   * 默认 false，不产生任何视觉反馈
   * Built-in success feedback: true shows the locale copy in a toast, or pass `{ message }`
   * for custom text; defaults to false, which produces no visual feedback.
   */
  feedback?: boolean | { message?: string }
}

export interface UseCopyReturn {
  /** 是否处于「已复制」状态 */
  copied: () => boolean
  /** 复制文本，失败返回 false */
  copy: (text: string) => Promise<boolean>
}

/** 复制到剪贴板并维护「已复制」状态，供复制按钮复用 */
export function useCopy(options: UseCopyOptions = {}): UseCopyReturn {
  const [copied, setCopied] = createSignal(false)
  const locale = useLocale()
  let timer: number | undefined

  onCleanup(() => {
    if (timer) window.clearTimeout(timer)
  })

  const notify = () => {
    const feedback = options.feedback
    if (!feedback) return
    const message =
      (typeof feedback === 'object' ? feedback.message : undefined) ?? locale.typography.copied
    toast.success(message)
  }

  const copy = async (text: string) => {
    if (!text) return false
    const ok = await copyText(text)
    if (!ok) return false
    setCopied(true)
    if (timer) window.clearTimeout(timer)
    timer = window.setTimeout(() => setCopied(false), options.duration ?? 1600)
    notify()
    options.onCopied?.(text)
    return true
  }

  return { copied, copy }
}