import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { isBrowser } from '@ew-color-picker/utils'

/** 预览来源：草稿可直接传 File / Blob，已落库的附件传业务标识（如 IndexedDB 主键） / Preview source: a draft File / Blob, or a business key such as an IndexedDB record id */
export type FileViewSource = File | Blob | string | null | undefined

export interface FileViewResolveContext {
  source: FileViewSource
  /** 展示名，便于适配器拼接路径或判断扩展名 / Display name, useful for building paths or reading the extension */
  name: string
}

/**
 * 适配器：把业务标识换成原件；返回空值表示原件已丢失。
 * Returning nothing means the original has been lost.
 */
export type FileViewResolver = (
  context: FileViewResolveContext,
) => Blob | null | undefined | Promise<Blob | null | undefined>

export interface FileViewTypeContext {
  source: FileViewSource
  name: string
  /** 已取到的原件，仅在按扩展名判断不出来时用于回退 / The resolved blob, only used as a fallback when the extension is unknown */
  blob?: Blob
}

export interface FileViewLink {
  href: string
  target?: string
  rel?: string
  download?: string
}

export interface FileViewLinkContext {
  url: string
  type: string
  name: string
  image: boolean
}

export interface UseFileViewOptions {
  /** 展示名，支持访问器；省略时取 File.name / Display name; falls back to File.name */
  name?: string | Accessor<string>
  /** 读取业务侧原件的适配器；source 本身是 File / Blob 时可省略 / Adapter for business-side originals; optional when the source is already a File / Blob */
  resolver?: FileViewResolver
  /** 自定义类型判断，返回空值回落内置的扩展名 → blob.type 规则 / Custom type resolution; return nothing to fall back to the built-in extension → blob.type rule */
  resolveType?: (context: FileViewTypeContext) => string | undefined
  /** 内置链接策略的打开方式：true 新标签打开，false 下载 / Open policy for the built-in link: true opens a new tab, false downloads */
  openInTab?: (context: FileViewLinkContext) => boolean
  /** 完全接管链接属性，返回空值表示不提供链接 / Take over the link attributes entirely; return nothing to render no link */
  toLink?: (context: FileViewLinkContext) => FileViewLink | undefined
  /** 读取或转换失败 / Called when reading or converting fails */
  onError?: (error: Error) => void
}

export interface UseFileViewReturn {
  /** 可直接用于 img.src 与 a.href，加载中或原件缺失时为 null / Ready for img.src and a.href; null while loading or when the original is missing */
  url: Accessor<string | null>
  /** MIME，未知时为空串 / MIME type, empty when unknown */
  type: Accessor<string>
  image: Accessor<boolean>
  loading: Accessor<boolean>
  error: Accessor<Error | null>
  /** 按类型给出打开或下载链接 / Open-or-download link derived from the type */
  link: Accessor<FileViewLink | undefined>
  /** 重新读取，例如原件读取失败后重试 / Read again, e.g. retry after a failed read */
  reload: () => void
}

/** 按扩展名判断可预览的类型，其余交给 blob.type 或调用方的 resolveType / Extensions that can be previewed; anything else falls back to blob.type or a custom resolveType */
const VIEW_TYPE_BY_EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jpe: 'image/jpeg',
  jfif: 'image/jpeg',
  pjp: 'image/jpeg',
  pjpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  apng: 'image/png',
  bmp: 'image/bmp',
  dib: 'image/bmp',
  ico: 'image/x-icon',
  cur: 'image/x-icon',
  avif: 'image/avif',
  avifs: 'image/avif',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  heic: 'image/heic',
  heif: 'image/heif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
}

const getExtension = (name: string) => {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
}

const typeByName = (name: string) => VIEW_TYPE_BY_EXT[getExtension(name)] ?? ''

const isBlob = (value: unknown): value is Blob =>
  typeof Blob !== 'undefined' && value instanceof Blob

const isImageType = (type: string) => type.startsWith('image/')

const revokeUrl = (url: string | null) => {
  if (url?.startsWith('blob:') && typeof URL !== 'undefined') {
    URL.revokeObjectURL(url)
  }
}

/**
 * 生成可直接使用的预览地址：补齐丢失的 MIME，SVG 走 data: 地址，
 * 缩略图与单独打开的文件都与页面隔离。
 * Create a usable preview URL: restore a missing MIME type, and send SVG through a data:
 * URL so both the thumbnail and the opened file stay isolated from the page.
 */
const toViewUrl = async (blob: Blob, type: string): Promise<string> => {
  const typed = type && blob.type !== type ? blob.slice(0, blob.size, type) : blob
  if (type !== 'image/svg+xml') return URL.createObjectURL(typed)
  const bytes = new Uint8Array(await typed.arrayBuffer())
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return `data:${type};base64,${btoa(binary)}`
}

/**
 * 附件预览：把 File 或业务标识解析成可用的 object URL，按扩展名判断图片 / PDF，
 * 并给出打开或下载链接；object URL 在来源切换与卸载时自动回收。
 * Attachment preview: resolve a File or a business key into a usable object URL,
 * classify images / PDFs by extension, and return an open-or-download link;
 * object URLs are revoked when the source changes or the owner is disposed.
 */
export function useFileView(
  source: FileViewSource | Accessor<FileViewSource>,
  options: UseFileViewOptions = {},
): UseFileViewReturn {
  const readSource: Accessor<FileViewSource> = typeof source === 'function' ? source : () => source
  const [url, setUrl] = createSignal<string | null>(null)
  const [blob, setBlob] = createSignal<Blob | null>(null)
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<Error | null>(null)
  const [revision, setRevision] = createSignal(0)

  const readName = () => {
    if (typeof options.name === 'function') return options.name()
    if (options.name !== undefined) return options.name
    const current = readSource()
    return isBlob(current) && 'name' in current ? (current as File).name : ''
  }

  const type = () => {
    const current = readSource()
    const original = blob() ?? undefined
    const name = readName()
    return (
      options.resolveType?.({ source: current, name, blob: original }) ||
      typeByName(name) ||
      original?.type ||
      ''
    )
  }

  const image = () => isImageType(type())

  createEffect(() => {
    const current = readSource()
    const name = readName()
    revision() // 手动重试也会重跑 / Manual retries re-run the effect

    setUrl(null)
    setBlob(null)
    setError(null)

    if (!current || !isBrowser) {
      setLoading(false)
      return
    }

    let active = true
    let objectUrl: string | null = null
    setLoading(true)

    void (async () => {
      try {
        const original = isBlob(current)
          ? current
          : ((await options.resolver?.({ source: current, name })) ?? null)
        if (!active) return
        if (!original) {
          setLoading(false)
          return
        }
        setBlob(original)
        const nextType =
          options.resolveType?.({ source: current, name, blob: original }) ||
          typeByName(name) ||
          original.type ||
          ''
        const created = await toViewUrl(original, nextType)
        if (!active) {
          revokeUrl(created)
          return
        }
        objectUrl = created
        setUrl(created)
        setLoading(false)
      } catch (cause) {
        if (!active) return
        const failure =
          cause instanceof Error ? cause : new Error('附件预览失败，请稍后重试')
        setError(failure)
        setLoading(false)
        options.onError?.(failure)
      }
    })()

    onCleanup(() => {
      active = false
      revokeUrl(objectUrl)
    })
  })

  const link = (): FileViewLink | undefined => {
    const currentUrl = url()
    if (!currentUrl) return undefined
    const currentType = type()
    const context: FileViewLinkContext = {
      url: currentUrl,
      type: currentType,
      name: readName(),
      image: isImageType(currentType),
    }
    if (options.toLink) return options.toLink(context)
    const openInTab = options.openInTab
      ? options.openInTab(context)
      : currentType === 'application/pdf' ||
        (context.image && currentType !== 'image/svg+xml')
    return openInTab
      ? { href: currentUrl, target: '_blank', rel: 'noreferrer' }
      : { href: currentUrl, download: context.name }
  }

  return {
    url,
    type,
    image,
    loading,
    error,
    link,
    reload: () => setRevision(value => value + 1),
  }
}