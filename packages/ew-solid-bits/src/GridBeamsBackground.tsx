import { splitProps } from 'solid-js'
import { cn } from './utils/cn'
import type { BackgroundBaseProps } from './AuroraBackground'

export interface GridBeamsBackgroundProps extends BackgroundBaseProps {
  /** 网格步长（px），默认 48 */
  cell?: number
  /** 光束扫过一次的时长（秒），默认 14 */
  speed?: number
  /** 光束颜色，默认半透明强调色 */
  color?: string
}

/** 网格光束背景：细网格 + 两条斜向扫光，纯 CSS 动画 */
export function GridBeamsBackground(props: GridBeamsBackgroundProps) {
  const [local] = splitProps(props, ['fixed', 'opacity', 'class', 'cell', 'speed', 'color'])

  return (
    <div
      class={cn('ew-bg', 'ew-grid-beams', local.fixed && 'ew-bg--fixed', local.class)}
      aria-hidden="true"
      style={{
        opacity: String(local.opacity ?? 1),
        '--ew-grid-cell': `${local.cell ?? 48}px`,
        '--ew-beam-speed': `${local.speed ?? 14}s`,
        '--ew-beam-color': local.color ?? 'color-mix(in srgb, var(--ew-accent) 55%, transparent)',
      }}
    >
      <span class="ew-grid-beams__beam ew-grid-beams__beam--a" />
      <span class="ew-grid-beams__beam ew-grid-beams__beam--b" />
    </div>
  )
}
