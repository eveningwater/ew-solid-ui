import { splitProps, type JSX } from 'solid-js'
import { cn } from './utils/cn'

export interface SpotlightCardProps {
  children: JSX.Element
  /** 光斑半径（px），默认 220 */
  radius?: number
  /** 光斑颜色，默认 var(--ew-accent) */
  color?: string
  /** 卡片底色，默认 var(--ew-card) */
  surface?: string
  class?: string
}

/** 聚光灯卡片：光斑跟随指针，位置通过 CSS 变量写入，零重渲染 */
export function SpotlightCard(props: SpotlightCardProps) {
  const [local] = splitProps(props, ['children', 'radius', 'color', 'surface', 'class'])

  const onPointerMove = (event: PointerEvent) => {
    const element = event.currentTarget as HTMLElement
    const rect = element.getBoundingClientRect()
    element.style.setProperty('--ew-spot-x', `${event.clientX - rect.left}px`)
    element.style.setProperty('--ew-spot-y', `${event.clientY - rect.top}px`)
  }

  return (
    <div
      class={cn('ew-spotlight', local.class)}
      style={{
        '--ew-spot-radius': `${local.radius ?? 220}px`,
        '--ew-spot-color': local.color ?? 'var(--ew-accent)',
        '--ew-spot-surface': local.surface ?? 'var(--ew-card)',
      }}
      onPointerMove={onPointerMove}
    >
      <div class="ew-spotlight__inner">{local.children}</div>
    </div>
  )
}
