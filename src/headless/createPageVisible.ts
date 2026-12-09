import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, off, on } from '@ew-color-picker/utils'

/**
 * 页面是否可见：基于 document.visibilityState，监听 visibilitychange。
 * SSR 下恒为 true，避免服务端渲染出隐藏态。
 * Page visibility based on document.visibilityState with a visibilitychange listener.
 * On SSR it is always true so server output never renders as hidden.
 */
export function createPageVisible(): Accessor<boolean> {
  if (!canUseDOM()) return () => true
  const [visible, setVisible] = createSignal(document.visibilityState !== 'hidden')

  createEffect(() => {
    const sync = () => setVisible(document.visibilityState !== 'hidden')
    on(document, 'visibilitychange', sync)
    onCleanup(() => off(document, 'visibilitychange', sync))
  })

  return visible
}