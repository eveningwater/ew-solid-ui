import { splitProps, type JSX } from 'solid-js'
import { cn } from './utils/cn'

export interface GradientTextProps {
  children: JSX.Element
  /** 自定义渐变，默认强调色 → 深强调色 → 成功色 */
  gradient?: string
  /** 文字方向，默认 135deg */
  angle?: number
  class?: string
}

/** 渐变文字：用 background-clip 给文字上色，颜色默认全部来自主题令牌 */
export function GradientText(props: GradientTextProps) {
  const [local] = splitProps(props, ['children', 'gradient', 'angle', 'class'])

  const background = () =>
    local.gradient ??
    `linear-gradient(${local.angle ?? 135}deg, var(--ew-accent) 0%, var(--ew-accent-strong) 46%, var(--ew-ok) 100%)`

  return (
    <span class={cn('ew-gradient-text', local.class)} style={{ background: background() }}>
      {local.children}
    </span>
  )
}

