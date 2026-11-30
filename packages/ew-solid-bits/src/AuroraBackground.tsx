import { splitProps } from 'solid-js'
import { cn } from './utils/cn'

/** 背景组件通用属性 */
export interface BackgroundBaseProps {
  /** 固定到视口；默认铺满最近的定位父元素 */
  fixed?: boolean
  /** 整体不透明度，0-1，默认 1 */
  opacity?: number
  class?: string
}

export interface AuroraBackgroundProps extends BackgroundBaseProps {
  /** 漂移周期（秒），默认 20 */
  speed?: number
  /** 光斑模糊半径（px），默认 70 */
  blur?: number
  /** 三个光斑颜色，默认 accent / ok / warn */
  colors?: string[]
}

/** 极光背景：三层模糊光斑缓慢漂移，纯 CSS，适合大标题 hero */
export function AuroraBackground(props: AuroraBackgroundProps) {
  const [local] = splitProps(props, ['fixed', 'opacity', 'class', 'speed', 'blur', 'colors'])
  const colors = () => local.colors ?? ['var(--ew-accent)', 'var(--ew-ok)', 'var(--ew-warn)']

  return (
    <div
      class={cn('ew-bg', 'ew-aurora', local.fixed && 'ew-bg--fixed', local.class)}
      aria-hidden="true"
      style={{
        opacity: String(local.opacity ?? 1),
        '--ew-aurora-speed': `${local.speed ?? 20}s`,
        '--ew-aurora-blur': `${local.blur ?? 70}px`,
        '--ew-aurora-c1': colors()[0],
        '--ew-aurora-c2': colors()[1],
        '--ew-aurora-c3': colors()[2],
      }}
    >
      <span class="ew-aurora__blob ew-aurora__blob--a" />
      <span class="ew-aurora__blob ew-aurora__blob--b" />
      <span class="ew-aurora__blob ew-aurora__blob--c" />
    </div>
  )
}
