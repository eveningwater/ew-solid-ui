import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, off, on } from '@ew-color-picker/utils'

/**
 * 是否开启了系统「减少动态效果」：读取 matchMedia 并监听 change。
 * SSR 或缺少 matchMedia 时直接返回 defaultValue。
 * Whether the system prefers reduced motion: reads matchMedia and listens to change.
 * On SSR or without matchMedia it returns defaultValue.
 */
export function createReducedMotion(defaultValue = false): Accessor<boolean> {
  if (!canUseDOM() || typeof window.matchMedia !== 'function') return () => defaultValue
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  const [reduced, setReduced] = createSignal(query.matches)

  const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)

  createEffect(() => {
    if (typeof query.addEventListener === 'function') {
      const listener = (event: Event) => onChange(event as MediaQueryListEvent)
      on(query, 'change', listener)
      onCleanup(() => off(query, 'change', listener))
      return
    }
    // 老版 Safari 只有 addListener / Old Safari only ships addListener
    query.addListener(onChange)
    onCleanup(() => query.removeListener(onChange))
  })

  return reduced
}