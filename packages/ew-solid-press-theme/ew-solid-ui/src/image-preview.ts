import { onCleanup, type Accessor } from 'solid-js'
import { $$, isObject, toArray } from '@ew-color-picker/utils'
import EWViewer from 'ew-viewer'
import { useDocs } from 'ew-solid-press/runtime'
import type { ImagePreviewConfig, ImagePreviewOptions } from 'ew-solid-press'

/** 图片预览的运行时形态：关闭时为 null，其余情况合并成选项对象 */
const resolveOptions = (value: ImagePreviewConfig | undefined): ImagePreviewOptions | null => {
  if (value === false) return null
  return isObject(value) ? value : {}
}

export interface ImagePreviewReturn {
  /** 是否启用预览，用于给文章根节点加类名 / Whether preview is on, used for the article class */
  enabled: Accessor<boolean>
  /** 正文容器的点击处理器 / Click handler attached to the article */
  onClick: (event: MouseEvent) => void
}

/**
 * 正文图片点击预览：把点击委托到 Markdown HTML 块，命中图片时交给 ew-viewer。
 * 示例块（demo）与链接里的图片不接管，避免和示例交互、跳转冲突。
 * Click-to-preview for content images: delegate clicks on Markdown HTML blocks and hand the
 * matching image to ew-viewer. Demo blocks and images inside links are left alone so demo
 * interactions and navigation keep working.
 */
export const createImagePreview = (): ImagePreviewReturn => {
  const docs = useDocs()
  const options = () => resolveOptions(docs.themeConfig.imagePreview)
  const enabled = () => options() !== null
  let viewer: EWViewer | null = null

  onCleanup(() => {
    viewer?.destroy()
    viewer = null
  })

  const onClick = (event: MouseEvent) => {
    const config = options()
    if (!config) return
    const target = event.target instanceof Element ? event.target : null
    const img = target?.closest('img')
    if (!img || img.closest('a') || !img.closest('.ew-doc-block--html')) return

    const content = img.closest<HTMLElement>('.ew-doc-content')
    const current = img.getAttribute('src')
    if (!content || !current) return

    const images = toArray($$<HTMLImageElement>('.ew-doc-block--html img', content))
      .filter(node => !node.closest('a'))
      .map(node => node.getAttribute('src') ?? '')
      .filter(Boolean)
    const list = config.gallery === false ? [current] : images

    event.preventDefault()
    viewer?.destroy()
    viewer = new EWViewer({
      img: list,
      previewMode: config.previewMode ?? 'img',
      isClickOutside: config.closeOnMask,
      zIndex: config.zIndex,
      showToolBar: config.toolbar,
      zoomOnWheeling: config.wheelZoom,
      minImageRatio: config.minScale,
      maxImageRatio: config.maxScale,
    })
    viewer.viewImage(config.gallery === false ? 0 : Math.max(0, images.indexOf(current)))
  }

  return { enabled, onClick }
}