import { Show, createEffect, createSignal, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { canUseDOM } from '../../utils/dom'

export interface WatermarkProps {
  /** 文字水印，数组表示多行 */
  text?: string | string[]
  /** 图片水印（同源或 data URL） */
  image?: string
  /** 旋转角度，默认 -22 */
  rotate?: number
  /** 横向 / 纵向间距 */
  gap?: [number, number]
  fontSize?: number
  color?: string
  /** 整体透明度，默认 0.15 */
  opacity?: number
  /** 固定的全屏水印 */
  fullscreen?: boolean
  zIndex?: number
  class?: string
  children?: JSX.Element
}

const DEFAULT_GAP: [number, number] = [100, 100]

/** 水印：Canvas 生成平铺图，作为容器背景重复 */
export function Watermark(props: WatermarkProps) {
  const [local] = splitProps(props, [
    'text',
    'image',
    'rotate',
    'gap',
    'fontSize',
    'color',
    'opacity',
    'fullscreen',
    'zIndex',
    'class',
    'children',
  ])
  const [url, setUrl] = createSignal('')

  const paint = (image?: HTMLImageElement) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const fontSize = local.fontSize ?? 14
    const gapX = (local.gap ?? DEFAULT_GAP)[0]
    const gapY = (local.gap ?? DEFAULT_GAP)[1]
    const radians = ((local.rotate ?? -22) * Math.PI) / 180
    const sin = Math.abs(Math.sin(radians))
    const cos = Math.abs(Math.cos(radians))

    let contentWidth = 0
    let contentHeight = 0
    let lines: string[] = []

    if (image) {
      contentWidth = image.width
      contentHeight = image.height
    } else {
      lines = (Array.isArray(local.text) ? local.text : [local.text ?? '']).filter(Boolean)
      ctx.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`
      contentWidth = Math.max(...lines.map(line => ctx.measureText(line).width), 0)
      contentHeight = lines.length * fontSize * 1.5
    }

    canvas.width = Math.ceil(contentWidth * cos + contentHeight * sin + gapX)
    canvas.height = Math.ceil(contentWidth * sin + contentHeight * cos + gapY)

    // canvas 尺寸变化会重置上下文，需要重新设置样式
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate(radians)
    ctx.globalAlpha = local.opacity ?? 0.15

    if (image) {
      ctx.drawImage(image, -image.width / 2, -image.height / 2)
    } else {
      ctx.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`
      const color = local.color ?? '#000'
      // canvas 不认识 CSS 变量，传 var() 时回退到黑色
      ctx.fillStyle = color.includes('var(') ? '#000' : color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      lines.forEach((line, index) => {
        ctx.fillText(line, 0, (index - (lines.length - 1) / 2) * fontSize * 1.5)
      })
    }

    setUrl(canvas.toDataURL('image/png'))
  }

  createEffect(() => {
    if (!canUseDOM) return
    // 显式读取依赖，保证文本 / 间距 / 角度等变化时重绘
    const source = local.image
    const text = local.text
    const fontSize = local.fontSize
    const gap = local.gap
    const rotate = local.rotate
    const color = local.color
    const opacity = local.opacity
    void text
    void fontSize
    void gap
    void rotate
    void color
    void opacity

    if (source) {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.onload = () => paint(image)
      image.src = source
      return
    }
    paint()
  })

  return (
    <div
      class={cn(
        'ew-watermark',
        local.fullscreen && 'ew-watermark--fullscreen',
        local.class,
      )}
    >
      <Show when={local.children}>{local.children}</Show>
      <div
        class="ew-watermark__layer"
        aria-hidden="true"
        style={{
          'background-image': url() ? `url(${url()})` : undefined,
          'z-index': `${local.zIndex ?? 9}`,
        }}
      />
    </div>
  )
}
