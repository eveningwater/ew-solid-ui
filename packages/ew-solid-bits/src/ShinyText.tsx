import { splitProps, type JSX } from 'solid-js'
import { cn } from './utils/cn'

export interface ShinyTextProps {
  children: JSX.Element
  /** 扫光周期（秒），默认 3 */
  speed?: number
  /** 关闭动画时只保留静态文字 */
  animated?: boolean
  class?: string
}

/** 扫光文字：高光沿文字横向扫过，颜色取自 --ew-ink 与 --ew-accent */
export function ShinyText(props: ShinyTextProps) {
  const [local] = splitProps(props, ['children', 'speed', 'animated', 'class'])

  return (
    <span
      class={cn('ew-shiny-text', local.animated === false && 'ew-shiny-text--static', local.class)}
      style={{ '--ew-shiny-duration': `${local.speed ?? 3}s` }}
    >
      {local.children}
    </span>
  )
}
