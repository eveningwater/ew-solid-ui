import type { ResolvedDocsConfig } from '../types'

export interface PageAssets {
  /** 客户端入口脚本，已含 base */
  entry: string
  styles: string[]
  preloads: string[]
}

export interface PageHtmlOptions {
  config: ResolvedDocsConfig
  title: string
  description: string
  head: string
  app: string
  assets: PageAssets
  path: string
  /** SSR hydration 脚本，必须早于客户端入口执行 */
  hydration?: string
  /** 404 等不预渲染内容的页面 */
  empty?: boolean
  /** 当前页面语言；省略时取第一个 locale */
  lang?: string
}

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const withBase = (base: string, path: string): string =>
  `${base}${path.replace(/^\/+/, '')}`.replace(/([^:]\/)\/+/g, '$1')

/**
 * 解析站点地址：允许省略协议（按 https 补全），非法或只有路径时返回 undefined。
 * siteUrl 常来自部署环境变量，缺协议、空值或误填成挂载路径都不该让整次构建失败。
 * Resolve the site URL, assuming https when the protocol is missing. Returns
 * undefined for malformed or path-only values so canonical/sitemap can be skipped.
 */
export const resolveSiteUrl = (siteUrl: string): URL | undefined => {
  const value = siteUrl.trim()
  if (!value) return undefined
  // 已带协议或只有路径时不再补 https，避免把 `https://` 拼成 `https://https://`
  // Do not prepend https when a scheme or a bare path is already present
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value)
  const candidates = hasScheme || value.startsWith('/') ? [value] : [`https://${value}`]
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate)
      if (url.protocol === 'http:' || url.protocol === 'https:') return url
    } catch {
      // 换下一个候选 / try the next candidate
    }
  }
  return undefined
}

/**
 * 站点绝对地址：siteUrl 只取 origin，路径由 base + 页面路径组成。
 * 这样站点挂在子路径时 canonical 与 sitemap 不会丢掉 base。
 * Absolute page URL: take the origin from siteUrl and build the path from
 * base + route, so sub-path deployments keep their prefix.
 */
export const absolutePageUrl = (siteUrl: string, base: string, path: string): string => {
  const origin = resolveSiteUrl(siteUrl)?.origin
  if (!origin) throw new Error(`[ew-solid-press] siteUrl 不是合法的绝对地址：${siteUrl}`)
  const basePath = base.startsWith('/') ? base : `/${base}`
  const prefix = basePath.replace(/^\/+|\/+$/g, '')
  let relative = path.replace(/^\/+/, '')
  if (prefix && (relative === prefix || relative.startsWith(`${prefix}/`))) {
    relative = relative.slice(prefix.length).replace(/^\/+/, '')
  }
  if (!relative) return `${origin}${basePath.endsWith('/') ? basePath : `${basePath}/`}`
  return `${origin}${prefix ? `/${prefix}` : ''}/${relative}`
}

/** 首屏防闪烁：主题包可以通过 themeConfig.darkTheme 指定暗色令牌的 data-theme 取值 */
export const themeBootstrap = (darkTheme: string): string =>
  `(function(){try{var n=${JSON.stringify(darkTheme)};var s=localStorage.getItem('ew-solid-press-theme');var d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;if(s==='dark'||s===n||(!s&&d)){document.documentElement.dataset.theme=n}}catch(e){}})()`

/** 兼容旧 hash 链接：把 #/en/guide 之类的地址替换成正式路径 */
export const redirectBootstrap = (config: ResolvedDocsConfig): string => {
  const map = JSON.stringify(config.redirects)
  const base = JSON.stringify(config.base)
  return `(function(){var m=${map};var base=${base};var h=location.hash;if(!h)return;if(m[h]){location.replace(base+m[h].replace(/^\\/+/, ''));return}var r=h.match(/^#\\/(en|zh)\\/([\\w-]+)/);if(!r)return;location.replace(base+(r[1]==='zh'?'zh/':'')+r[2]+'/')})()`
}

export const createPageHtml = (options: PageHtmlOptions): string => {
  const { config, title, description, head, app, assets, path } = options
  const lang = options.lang ?? config.locales[0]?.lang ?? 'en'
  const styleTags = assets.styles
    .map(href => `<link rel="stylesheet" href="${escapeHtml(href)}">`)
    .join('\n    ')
  const preloadTags = assets.preloads
    .map(href => `<link rel="modulepreload" href="${escapeHtml(href)}">`)
    .join('\n    ')
  const canonical = resolveSiteUrl(config.siteUrl)
    ? `<link rel="canonical" href="${escapeHtml(absolutePageUrl(config.siteUrl, config.base, path))}">`
    : ''
  // 预渲染页面的 head 已包含 <title>，避免重复输出
  const titleTag = /<title[\s>]/i.test(head) ? '' : `<title>${escapeHtml(title)}</title>`

  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${titleTag}
    <meta name="description" content="${escapeHtml(description)}">
    ${canonical}
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <script>${themeBootstrap(config.themeConfig.darkTheme ?? 'dark')}</script>
    <script>${redirectBootstrap(config)}</script>
    ${config.head.join('\n    ')}
    ${head}
    ${styleTags}
    ${preloadTags}
  </head>
  <body>
    ${options.hydration ?? ''}
    <div id="app">${options.empty ? '' : app}</div>
    <script type="module" src="${escapeHtml(assets.entry)}"></script>
  </body>
</html>
`
}

export const pageAssetsFromManifest = (
  base: string,
  manifest: Record<string, { file: string; css?: string[]; isEntry?: boolean; imports?: string[] }>,
): PageAssets => {
  const entry = Object.values(manifest).find(item => item.isEntry)
  if (!entry) throw new Error('[ew-solid-press] 客户端构建产物缺少入口，无法生成 HTML')
  const preloads = (entry.imports ?? [])
    .map(key => manifest[key])
    .filter((item): item is { file: string } => Boolean(item))
    .map(item => withBase(base, item.file))
  return {
    entry: withBase(base, entry.file),
    styles: (entry.css ?? []).map(file => withBase(base, file)),
    preloads,
  }
}

export const stripHtml = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()