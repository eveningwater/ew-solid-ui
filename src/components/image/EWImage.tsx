import { Show, createEffect, createSignal, onCleanup, splitProps } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import EWViewer from 'ew-viewer'
import { Button } from '../button'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { clamp } from '../../utils/number'

export interface EWImageProps {
  src?: string
  alt?: string
  /** object-fit，默认 cover */
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
  /** 懒加载，默认 true */
  lazy?: boolean
  /** 加载失败时的兜底图 URL */
  fallback?: string
  width?: string | number
  height?: string | number
  radius?: string
  class?: string
  imgClass?: string
  /** 纯占位（无 src 也渲染） */
  empty?: boolean
  /** 占位文案，默认「图」 */
  placeholderText?: string
  /** 点击图片打开大图预览，默认开启；传 false 关闭 */
  preview?: boolean
  /** 预览使用的高清图，缺省复用 src */
  previewSrc?: string
  /** 多图预览列表；传入后点击打开带缩略图与左右切换的画廊 */
  previewImgs?: string[]
  /** 预览打开时的初始下标，缺省按当前 src 在 previewImgs 中的位置 */
  previewIndex?: number
}

const toSize = (value: string | number | undefined): string | undefined => {
  if (value === undefined) return undefined
  return isNumber(value) ? `${value}px` : value
}

/**
 * 统一图片组件：懒加载、加载中骨架、失败兜底、object-fit、尺寸控制与大图预览。
 * 预览交给 ew-viewer：缩放、旋转、翻转、全屏、1:1 等交互由厂商实现。
 */
export function EWImage(props: EWImageProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'src',
    'alt',
    'fit',
    'lazy',
    'fallback',
    'width',
    'height',
    'radius',
    'class',
    'imgClass',
    'empty',
    'placeholderText',
    'preview',
    'previewSrc',
    'previewImgs',
    'previewIndex',
  ])

  const [errored, setErrored] = createSignal(false)
  const [loaded, setLoaded] = createSignal(false)
  let viewer: EWViewer | null = null

  // src 变化时重置加载状态
  createEffect(() => {
    void local.src
    setErrored(false)
    setLoaded(false)
  })

  onCleanup(() => {
    viewer?.destroy()
    viewer = null
  })

  const containerStyle = () => ({
    width: toSize(local.width),
    height: toSize(local.height),
    'border-radius': local.radius,
  })

  const imgStyle = () => ({
    'object-fit': local.fit,
    opacity: loaded() ? 1 : 0,
  })

  const showFallback = () => errored() || !local.src
  const placeholder = () => local.placeholderText ?? t.image.placeholder
  const previewEnabled = () => local.preview !== false && !!local.src && !errored()

  const previewList = () => {
    if (local.previewImgs?.length) return local.previewImgs
    const single = local.previewSrc ?? local.src
    return single ? [single] : []
  }

  const startIndex = () => {
    const list = previewList()
    if (local.previewIndex !== undefined) return local.previewIndex
    const current = local.previewSrc ?? local.src
    const found = current ? list.indexOf(current) : -1
    return found >= 0 ? found : 0
  }

  const openPreview = () => {
    const list = previewList()
    if (!list.length) return
    // 每次打开重建，保证图片列表与初始下标跟随最新入参
    viewer?.destroy()
    viewer = new EWViewer({
      img: list,
      previewMode: 'img',
    })
    viewer.viewImage(clamp(startIndex(), 0, list.length - 1))
  }

  const imageNode = () => (
    <img
      class={cn('ew-image__img', local.imgClass)}
      src={errored() && local.fallback ? local.fallback : local.src}
      alt={local.alt ?? ''}
      loading={local.lazy === false ? 'eager' : 'lazy'}
      style={imgStyle()}
      onLoad={() => setLoaded(true)}
      onError={() => setErrored(true)}
    />
  )

  if (props.empty || (!local.src && !local.fallback)) {
    return (
      <span class={cn('ew-image', 'ew-image--empty', local.class)} style={containerStyle()}>
        {placeholder()}
      </span>
    )
  }

  return (
    <span class={cn('ew-image', local.class)} style={containerStyle()}>
      <Show when={!loaded() && !errored()}>
        <span class="ew-image__skeleton" />
      </Show>
      <Show when={showFallback() && !local.fallback}>
        <span class="ew-image__fallback">{placeholder()}</span>
      </Show>
      <Show when={!showFallback() || local.fallback}>
        <Show when={previewEnabled()} fallback={imageNode()}>
          <Button
            variant="ghost"
            class="ew-image__trigger"
            aria-label={t.image.preview}
            onClick={openPreview}
          >
            {imageNode()}
          </Button>
        </Show>
      </Show>
    </span>
  )
}
