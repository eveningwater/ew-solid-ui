import { isBrowser } from '@ew-color-picker/utils'
import { createSignal, onCleanup, type Accessor } from 'solid-js'

export type ImageCompressMime = 'image/webp' | 'image/jpeg' | 'image/png'

export interface ImageCompressOptions {
  /** 长边上限，默认 1920 / Max long edge, defaults to 1920 */
  maxEdge?: number
  /** 初始质量，默认 0.82 / Initial quality, defaults to 0.82 */
  quality?: number
  /** 目标体积上限，默认 800KB / Target size, defaults to 800KB */
  maxBytes?: number
  /** 体积仍超标时降到的最低质量，默认 0.5 / Lowest quality when shrinking, defaults to 0.5 */
  minQuality?: number
  /** 输出格式，默认 webp，不支持时回落 jpeg / Output type; defaults to webp with a jpeg fallback */
  mimeType?: ImageCompressMime
}

export interface CompressedImage {
  /** 压缩后的图片数据 / Compressed image data */
  blob: Blob
  width: number
  height: number
  /** 最终的 MIME，可能与入参不同（WebP 不支持时回落 JPEG） / Final MIME, possibly falling back to JPEG */
  mime: ImageCompressMime
  /** 带新后缀的文件名 / Filename with the new extension */
  filename: string
  /** 压缩前字节数 / Byte size before compression */
  originalSize: number
  /** 压缩前宽高 / Dimensions before compression */
  originalWidth: number
  originalHeight: number
}

export interface UseImageCompressReturn {
  /** 是否正在压缩 / Whether compression is running */
  compressing: Accessor<boolean>
  /** 最近一次失败信息 / Latest failure message */
  error: Accessor<string | null>
  /** 最近一次压缩结果 / Latest compression result */
  result: Accessor<CompressedImage | null>
  /** 当前环境是否支持 canvas 压缩 / Whether canvas compression is available */
  supported: boolean
  /** 压缩图片；失败时会抛出带提示的 Error，并同步写入 error / Compress an image; throws a descriptive Error and updates error on failure */
  compress: (file: File, options?: ImageCompressOptions) => Promise<CompressedImage>
  /** 清空状态 / Clear state */
  reset: () => void
}

const DEFAULTS: Required<Omit<ImageCompressOptions, 'mimeType'>> = {
  maxEdge: 1920,
  quality: 0.82,
  maxBytes: 800 * 1024,
  minQuality: 0.5,
}

const EXTENSIONS: Record<ImageCompressMime, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

const isSupported = (): boolean =>
  isBrowser && typeof document !== 'undefined' && typeof document.createElement === 'function'

const toBlob = (canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> =>
  new Promise(resolve => canvas.toBlob(resolve, mime, quality))

const loadBitmap = async (file: File): Promise<ImageBitmap | HTMLImageElement> => {
  if (typeof createImageBitmap === 'function') {
    try {
      // 按 EXIF 方向摆正，避免手机竖拍照片被旋转 / Apply EXIF orientation so portrait photos are not rotated
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      try {
        return await createImageBitmap(file)
      } catch {
        // 落到 img 兜底 / Fall back to an <img>
      }
    }
  }

  return await new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片读取失败'))
    }
    img.src = url
  })
}

const releaseBitmap = (bitmap: ImageBitmap | HTMLImageElement) => {
  if ('close' in bitmap) bitmap.close()
}

const encode = async (
  canvas: HTMLCanvasElement,
  mimes: ImageCompressMime[],
  quality: number,
): Promise<{ blob: Blob; mime: ImageCompressMime } | null> => {
  for (const mime of mimes) {
    const blob = await toBlob(canvas, mime, quality)
    if (blob) return { blob, mime }
  }
  return null
}

/**
 * 压缩图片：长边限制 + WebP 编码 + 体积回落，非 WebP 环境退化为 JPEG。
 * 纯浏览器 API，可直接在非组件场景调用。
 * Compress an image with a long-edge limit, WebP encoding and size back-off,
 * degrading to JPEG where WebP is unavailable. Pure browser API, usable outside components.
 */
export async function compressImage(
  file: File,
  options: ImageCompressOptions = {},
): Promise<CompressedImage> {
  if (!isSupported()) throw new Error('当前环境不支持图片压缩')

  const opts = { ...DEFAULTS, ...options }
  const bitmap = await loadBitmap(file)
  const originalWidth = bitmap.width
  const originalHeight = bitmap.height

  const scale = Math.min(1, opts.maxEdge / Math.max(originalWidth, originalHeight))
  const width = Math.max(1, Math.round(originalWidth * scale))
  const height = Math.max(1, Math.round(originalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    releaseBitmap(bitmap)
    throw new Error('当前浏览器不支持图片压缩')
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  releaseBitmap(bitmap)

  const preferred = options.mimeType
  const candidates: ImageCompressMime[] = preferred
    ? preferred === 'image/jpeg'
      ? ['image/jpeg']
      : [preferred, 'image/jpeg']
    : ['image/webp', 'image/jpeg']

  let quality = opts.quality
  const encoded = await encode(canvas, candidates, quality)
  if (!encoded) throw new Error('图片编码失败，请更换图片重试')

  const { mime } = encoded
  let { blob } = encoded

  // PNG 为无损格式，降质无效；其余格式在体积超标时逐步降质 / PNG is lossless, so only lossy formats shrink
  if (mime !== 'image/png') {
    while (blob.size > opts.maxBytes && quality > opts.minQuality) {
      quality = Math.max(opts.minQuality, Number((quality - 0.1).toFixed(2)))
      const next = await toBlob(canvas, mime, quality)
      if (!next) break
      blob = next
    }
  }

  const base = file.name.replace(/\.[^.]+$/, '') || 'image'
  return {
    blob,
    width,
    height,
    mime,
    filename: `${base}.${EXTENSIONS[mime]}`,
    originalSize: file.size,
    originalWidth,
    originalHeight,
  }
}

/**
 * 图片压缩 hook：在 compressImage 之上维护 loading / error / result，
 * 适合上传前处理，UI 完全由调用方决定。
 * Image compression hook: wraps compressImage with loading / error / result state
 * for pre-upload processing; the UI is entirely up to the caller.
 */
export function useImageCompress(
  options: ImageCompressOptions = {},
): UseImageCompressReturn {
  const [compressing, setCompressing] = createSignal(false)
  const [error, setError] = createSignal<string | null>(null)
  const [result, setResult] = createSignal<CompressedImage | null>(null)

  let token = 0

  const compress = async (file: File, override: ImageCompressOptions = {}) => {
    const at = ++token
    setCompressing(true)
    setError(null)
    try {
      const next = await compressImage(file, { ...options, ...override })
      if (at === token) {
        setResult(next)
        setCompressing(false)
      }
      return next
    } catch (cause) {
      const reason = cause instanceof Error ? cause : new Error('图片压缩失败')
      if (at === token) {
        setError(reason.message)
        setCompressing(false)
      }
      throw reason
    }
  }

  const reset = () => {
    token += 1
    setCompressing(false)
    setError(null)
    setResult(null)
  }

  onCleanup(() => {
    token += 1
  })

  return { compressing, error, result, supported: isSupported(), compress, reset }
}