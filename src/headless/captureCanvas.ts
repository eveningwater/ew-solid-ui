export interface CaptureCanvasOptions {
  /** 图片 MIME 类型，默认 image/png / Image MIME type, defaults to image/png */
  type?: string
  /** 0-1 的编码质量，仅对有损格式生效 / Encoding quality from 0 to 1, only for lossy types */
  quality?: number
  /** 提供后作为文件名并触发下载 / Used as the file name and triggers a download when provided */
  filename?: string
}

/** 触发浏览器下载；服务端渲染下直接跳过 / Trigger a browser download, skipped during SSR */
const downloadBlob = (blob: Blob, filename: string) => {
  if (typeof document === 'undefined') return
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * 把画布导出为图片 Blob；传入 filename 时顺带触发下载。
 * WebGL 画布需要 preserveDrawingBuffer: true，或在每帧 render 之后立刻调用，否则可能得到空白图。
 * Export a canvas into an image Blob and optionally download it.
 * WebGL canvases need preserveDrawingBuffer: true, or a call right after each render, otherwise the
 * result may come back blank.
 */
export function captureCanvas(
  canvas: HTMLCanvasElement,
  options: CaptureCanvasOptions = {},
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof canvas?.toBlob !== 'function') {
      reject(new Error('[ew-solid-ui] captureCanvas needs a canvas element with toBlob.'))
      return
    }

    canvas.toBlob(
      blob => {
        if (!blob) {
          reject(
            new Error(
              '[ew-solid-ui] captureCanvas could not encode the canvas; try another type or check the drawing buffer.',
            ),
          )
          return
        }
        if (options.filename) downloadBlob(blob, options.filename)
        resolve(blob)
      },
      options.type ?? 'image/png',
      options.quality,
    )
  })
}