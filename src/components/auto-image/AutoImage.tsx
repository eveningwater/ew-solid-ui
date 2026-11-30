import { createEffect, onCleanup, splitProps } from 'solid-js'
import EWAutoImage from 'ew-auto-image'
import { cn } from '../../utils/cn'

export interface AutoImageProps {
  /** 长图地址 */
  src: string
  /** 宽高比（不是缩放倍数），决定裁剪高度，默认 16 / 9 */
  scale?: number
  alt?: string
  /** 悬停放大跟随的轴：vertical 跟随横向，horizontal 跟随纵向 */
  direction?: 'vertical' | 'horizontal'
  class?: string
}

/**
 * 长图自动裁剪：按比例裁出预览高度，悬停时跟随光标放大对应区域。
 * 交互与裁剪由 ew-auto-image 实现，本组件只负责生命周期与 Solid 入参同步。
 */
export function AutoImage(props: AutoImageProps) {
  const [local] = splitProps(props, ['src', 'scale', 'alt', 'direction', 'class'])
  let host: HTMLDivElement | undefined

  createEffect(() => {
    const src = local.src
    const scale = local.scale
    const alt = local.alt
    const direction = local.direction
    if (!host || !src) return

    // 不传值的选项直接省略，避免覆盖厂商默认值
    const options: { scale?: number; alt?: string; direction?: 'vertical' | 'horizontal' } = {}
    if (scale !== undefined) options.scale = scale
    if (alt !== undefined) options.alt = alt
    if (direction !== undefined) options.direction = direction

    const instance = new EWAutoImage(src, options, host)
    // createEffect 的返回值不会被当作清理函数，必须用 onCleanup
    onCleanup(() => instance.destroy())
  })

  return (
    <div
      class={cn('ew-auto-image', local.class)}
      ref={el => {
        host = el
      }}
    />
  )
}
