import { Show, createEffect, createSignal, onCleanup, splitProps } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import EWViewer from 'ew-viewer'
import { Button } from '../button'
import { Skeleton } from '../skeleton'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { clamp } from '../../utils/number'

export interface EWImageProps {
  src?: string
  alt?: string
  /** object-fit，默认 cover / object-fit; defaults to cover */
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
  /** 懒加载，默认 true / Lazy loading; defaults to true */
  lazy?: boolean
  /** 加载失败时的兜底图 URL / Fallback image URL used when loading fails */
  fallback?: string
  width?: string | number
  height?: string | number
  radius?: string
  class?: string
  imgClass?: string
  /** 根元素 id，供命令式查询或锚点使用 / Root element id for imperative lookups or anchors */
  id?: string
  /** 任意 data-* 属性，落到根元素；plain 形态落到原生 img / Arbitrary data-* attributes on the root element, or on the native img in plain mode */
  [key: `data-${string}`]: string | number | boolean | undefined
  /** 纯占位（无 src 也渲染） / Placeholder only (renders even without a src) */
  empty?: boolean
  /** 占位文案，默认「图」 / Placeholder text; defaults to "图" */
  placeholderText?: string
  /** 点击图片打开大图预览，默认开启；传 false 关闭 / Click the image to open the full-size preview (on by default); pass false to disable */
  preview?: boolean
  /** 预览使用的高清图，缺省复用 src / High-resolution image used for preview; falls back to src */
  previewSrc?: string
  /** 预览形态：default 带工具条与缩略图；minimal 只保留遮罩与图片，点击遮罩关闭 / Preview variant: default keeps the toolbar and thumbnails; minimal keeps only the mask and image, closed by clicking the mask */
  previewMode?: 'default' | 'minimal'
  /** 多图预览列表；传入后点击打开带缩略图与左右切换的画廊 / Multi-image preview list; when set, clicking opens a gallery with thumbnails and prev/next navigation */
  previewImgs?: string[]
  /** 极简形态：直出原生 img，不带容器、骨架、兜底与预览 / Plain form: renders a raw img with no container, skeleton, fallback or preview */
  plain?: boolean
  /** 加载失败回调 / Called when the image fails to load */
  onError?: (event: Event) => void
  /** 预览打开时的初始下标，缺省按当前 src 在 previewImgs 中的位置 / Initial index when the preview opens; defaults to the current src's position in previewImgs */
  previewIndex?: number
}

const toSize = (value: string | number | undefined): string | undefined => {
  if (value === undefined) return undefined
  return isNumber(value) ? `${value}px` : value
}

/**
 * 统一图片组件：懒加载、加载中骨架、失败兜底、object-fit、尺寸控制与大图预览。
 * Unified image component: lazy loading, loading skeleton, failure fallback, object-fit, sizing and full-size preview.
 * 预览交给 ew-viewer：缩放、旋转、翻转、全屏、1:1 等交互由厂商实现。
 * Preview is delegated to ew-viewer, which provides zoom, rotate, flip, fullscreen and 1:1 interactions.
 */
export function EWImage(props: EWImageProps) {
  const t = useLocale()
  const [local, rest] = splitProps(props, [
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
    'previewMode',
    'previewImgs',
    'previewIndex',
    'plain',
    'onError',
  ])

  const [errored, setErrored] = createSignal(false)
  const [loaded, setLoaded] = createSignal(false)
  let viewer: EWViewer | null = null

  // src 变化时重置加载状态 / Reset the loading state when src changes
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
    // 每次打开重建，保证图片列表与初始下标跟随最新入参 / Rebuild on every open so the image list and initial index follow the latest props
    viewer?.destroy()
    viewer = new EWViewer({
      img: list,
      previewMode: 'img',
      mode: local.previewMode ?? 'default',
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
      onError={event => {
        setErrored(true)
        local.onError?.(event)
      }}
    />
  )

  // plain：直出原生 img，尺寸、适配与预览都不介入 / plain: renders a raw img without touching sizing, fitting or preview
  if (local.plain) {
    return (
      <img
        {...rest}
        class={cn('ew-image--plain', local.class, local.imgClass)}
        src={local.src}
        alt={local.alt ?? ''}
        loading={local.lazy === false ? 'eager' : 'lazy'}
        style={{
          width: toSize(local.width),
          height: toSize(local.height),
          'object-fit': local.fit,
          'border-radius': local.radius,
        }}
        onError={event => local.onError?.(event)}
      />
    )
  }

  if (props.empty || (!local.src && !local.fallback)) {
    return (
      <span {...rest} class={cn('ew-image', 'ew-image--empty', local.class)} style={containerStyle()}>
        {placeholder()}
      </span>
    )
  }

  return (
    <span {...rest} class={cn('ew-image', local.class)} style={containerStyle()}>
      <Show when={!loaded() && !errored()}>
        <Skeleton block class="ew-image__skeleton" />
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
