import { createEffect, onCleanup, splitProps } from 'solid-js'
import EWAutoImage from '../../../packages/ew-auto-image/dist'
import { cn } from '../../utils/cn'

export interface AutoImageProps {
  /** 长图地址 / Long image URL */
  src: string
  /** 宽高比（不是缩放倍数），决定裁剪高度，默认 16 / 9 / Aspect ratio (not a zoom factor) that decides the crop height, defaults to 16 / 9 */
  scale?: number
  alt?: string
  class?: string
}

/**
 * 长图自动裁剪：按比例裁出预览高度，悬停时在裁剪框内平移查看，
 * 底部进度条提示当前所在位置。
 * 交互与裁剪由 ew-auto-image（>= 0.0.2）实现，本组件只负责生命周期与 Solid 入参同步。
 * Auto-crops long images: the preview height follows the ratio, hovering pans the
 * image inside the crop box, and the bottom progress bar shows the current position.
 * Interaction and cropping come from ew-auto-image (>= 0.0.2); this component only
 * handles lifecycle and syncing Solid props.
 */
export function AutoImage(props: AutoImageProps) {
  const [local] = splitProps(props, ['src', 'scale', 'alt', 'class'])
  let host: HTMLDivElement | undefined

  createEffect(() => {
    const src = local.src
    const scale = local.scale
    const alt = local.alt
    if (!host || !src) return

    // 不传值的选项直接省略，避免覆盖厂商默认值
    // Omit options that were not provided so vendor defaults are not overridden
    const options: { scale?: number; alt?: string } = {}
    if (scale !== undefined) options.scale = scale
    if (alt !== undefined) options.alt = alt

    const instance = new EWAutoImage(src, options, host)
    // createEffect 的返回值不会被当作清理函数，必须用 onCleanup
    // The return value of createEffect is not treated as a cleanup function, so onCleanup is required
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
