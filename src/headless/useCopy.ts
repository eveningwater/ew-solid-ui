import { createSignal, onCleanup } from 'solid-js'
import { copyText } from '@ew-color-picker/utils'

export interface UseCopyOptions {
  /** 复制成功后「已复制」状态的保持时长，默认 1600ms */
  duration?: number
  /** 复制成功回调，例如轻提示 */
  onCopied?: (text: string) => void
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
  let timer: number | undefined

  onCleanup(() => {
    if (timer) window.clearTimeout(timer)
  })

  const copy = async (text: string) => {
    if (!text) return false
    const ok = await copyText(text)
    if (!ok) return false
    setCopied(true)
    if (timer) window.clearTimeout(timer)
    timer = window.setTimeout(() => setCopied(false), options.duration ?? 1600)
    options.onCopied?.(text)
    return true
  }

  return { copied, copy }
}
