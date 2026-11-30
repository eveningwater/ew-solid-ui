import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from './utils/cn'

export interface BorderBeamProps {
  children?: JSX.Element
  /** 流光颜色，默认 var(--ew-accent) */
  color?: string
  /** 转一圈的时长（秒），默认 6 */
  duration?: number
  /** 光束跨度（角度），默认 120deg */
  size?: number
  /** 边框厚度（px），默认 1 */
  width?: number
  /** 圆角（px），默认 12 */
  radius?: number
  /** 关闭流光，只保留内容，默认 true */
  active?: boolean
  class?: string
}

/** 边框流光：conic-gradient 沿圆角边框旋转，用 mask 只保留描边区域 */
export function BorderBeam(props: BorderBeamProps) {
  const [local] = splitProps(props, [
    'children',
    'color',
    'duration',
    'size',
    'width',
    'radius',
    'active',
    'class',
  ])

  return (
    <div
      class={cn('ew-border-beam', local.class)}
      style={{
        'border-radius': `${local.radius ?? 12}px`,
        '--ew-border-beam-color': local.color ?? 'var(--ew-accent)',
        '--ew-border-beam-duration': `${local.duration ?? 6}s`,
        '--ew-border-beam-span': `${local.size ?? 120}deg`,
        '--ew-border-beam-width': `${local.width ?? 1}px`,
      }}
    >
      <Show when={local.active !== false}>
        <span class="ew-border-beam__ring" aria-hidden="true" />
      </Show>
      {local.children}
    </div>
  )
}
