import { createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { cn } from './utils/cn'
import type { BackgroundBaseProps } from './AuroraBackground'

export interface DotGridBackgroundProps extends BackgroundBaseProps {
  /** 网格步长（px），默认 26 */
  size?: number
  /** 点半径（px），默认 1.2 */
  dotSize?: number
  /** 光晕半径（px），默认 240 */
  radius?: number
  /** 光晕点颜色，默认 var(--ew-accent) */
  color?: string
}

/** 点阵光晕背景：底层点阵 + 跟随指针的高亮层，位置写入 CSS 变量 */
export function DotGridBackground(props: DotGridBackgroundProps) {
  const [local] = splitProps(props, ['fixed', 'opacity', 'class', 'size', 'dotSize', 'radius', 'color'])
  const [host, setHost] = createSignal<HTMLDivElement>()

  onMount(() => {
    const element = host()
    if (!element) return

    let frame = 0
    let pointerX = 0
    let pointerY = 0

    const apply = () => {
      frame = 0
      const rect = element.getBoundingClientRect()
      element.style.setProperty('--ew-dot-x', `${pointerX - rect.left}px`)
      element.style.setProperty('--ew-dot-y', `${pointerY - rect.top}px`)
    }

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      if (!frame) frame = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    onCleanup(() => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    })
  })

  return (
    <div
      ref={setHost}
      class={cn('ew-bg', 'ew-dot-grid', local.fixed && 'ew-bg--fixed', local.class)}
      aria-hidden="true"
      style={{
        opacity: String(local.opacity ?? 1),
        '--ew-dot-size': `${local.size ?? 26}px`,
        '--ew-dot-radius': `${local.dotSize ?? 1.2}px`,
        '--ew-dot-glow-radius': `${local.radius ?? 240}px`,
        '--ew-dot-color': local.color ?? 'var(--ew-accent)',
      }}
    >
      <span class="ew-dot-grid__base" />
      <span class="ew-dot-grid__glow" />
    </div>
  )
}
