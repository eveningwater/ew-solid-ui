import { onCleanup, onMount, type Accessor } from 'solid-js'

export interface UseDismissOptions {
  /** 仅在弹层打开时生效 */
  enabled: Accessor<boolean>
  /** 点击外部或按下 Esc 时调用 */
  onDismiss: () => void
  /** 点击这些选择器命中的元素时不关闭（用于嵌套弹层） */
  ignoreSelector?: string
}

export interface UseDismissReturn {
  /** 把根元素注册给 hook，用于判断点击是否在内部 */
  setRootRef: (el: HTMLElement) => void
}

/**
 * 弹层通用关闭行为：点击外部关闭 + Esc 关闭。
 * 只注册事件，不渲染任何 DOM。
 */
export function useDismiss(options: UseDismissOptions): UseDismissReturn {
  let rootEl: HTMLElement | undefined

  const setRootRef = (el: HTMLElement) => {
    rootEl = el
  }

  onMount(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!options.enabled()) return
      const target = event.target as Element | null
      if (!target) return
      if (options.ignoreSelector && target.closest?.(options.ignoreSelector)) return
      if (rootEl && rootEl.contains(target)) return
      options.onDismiss()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !options.enabled()) return
      options.onDismiss()
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    onCleanup(() => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    })
  })

  return { setRootRef }
}
