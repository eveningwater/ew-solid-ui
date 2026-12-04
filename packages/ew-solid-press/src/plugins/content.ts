/**
 * 内容适配插件：面向从 VitePress 等旧文档站迁移的场景。
 * 1. 把 Markdown / HTML 中的站内链接改写成带 base 的绝对路径，顺带清理 .md 与 /index；
 * 2. 把旧站遗留的自定义组件（如 <PlaygroundEntry />）替换成静态链接。
 * Content adapter plugin for sites migrated from older docs toolchains.
 */
import { relative, resolve, sep } from 'node:path'
import type MarkdownIt from 'markdown-it'
import type { DocsPlugin, ResolvedDocsConfig } from '../types'

/** 旧站自定义组件的替换规则 */
export interface ContentComponentLink {
  /** 目标地址，站内路径会自动补上 base */
  href: string
  /** 链接文字，缺省时读取组件上的 label 属性，再缺省用组件名 */
  text?: string
  /** 链接类名，默认 ew-content-link */
  className?: string
  /** 是否在新窗口打开，默认 false */
  external?: boolean
}

export interface ContentPluginOptions {
  /**
   * 组件名 -> 静态链接，例如 { PlaygroundEntry: { href: '/playground.html' } }
   * Component name to static link, e.g. { PlaygroundEntry: { href: '/playground.html' } }
   */
  components?: Record<string, ContentComponentLink>
}

interface HtmlToken {
  type: string
  content: string
  children?: HtmlToken[]
  attrGet: (name: string) => string | null
  attrSet: (name: string, value: string) => void
}

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i
const LINK_ATTR = /(\b(?:href|src)\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi
const LABEL_ATTR = /\blabel\s*=\s*"([^"]*)"/i

const normalizeRoute = (path: string): string => {
  const normalized = `/${path}`.replace(/\/+/g, '/').replace(/\/$/, '')
  return normalized || '/'
}

export const createContentPlugin = (options: ContentPluginOptions = {}): DocsPlugin => {
  let config: ResolvedDocsConfig | undefined

  /** 内容文件对应的语言，取目录最深的匹配项 */
  const localeOf = (file: string): ResolvedDocsConfig['locales'][number] | undefined => {
    if (!config) return undefined
    const abs = resolve(config.root, file.replace(/^\/+/, ''))
    return [...config.locales]
      .sort((a, b) => b.absDir.length - a.absDir.length)
      .find(locale => abs === locale.absDir || abs.startsWith(`${locale.absDir}${sep}`))
  }

  /** 当前页面在站点内的目录，用于解析相对链接 */
  const pageDir = (file: string): string | undefined => {
    if (!config) return undefined
    const locale = localeOf(file)
    if (!locale) return undefined
    const abs = resolve(config.root, file.replace(/^\/+/, ''))
    const rel = relative(locale.absDir, abs).split(sep).join('/').replace(/\.(md|tsx)$/i, '')
    const isIndex = rel === 'index' || rel.endsWith('/index')
    const clean = isIndex ? rel.replace(/(^|\/)index$/, '') : rel
    const route = normalizeRoute(`${locale.base}${clean}`)
    return isIndex ? `${route === '/' ? '' : route}/` : route.replace(/\/[^/]*$/, '/') || '/'
  }

  /** 站内路径 -> 带 base 的绝对路径 */
  const toAbsolute = (pathname: string): string => {
    if (!config) return pathname
    if (config.base !== '/' && pathname.startsWith(config.base)) return pathname
    let path = pathname.replace(/\.md$/i, '').replace(/\/index$/i, '/')
    if (path !== '/') path = path.replace(/\/+$/, '')
    if (path === '/' || path === '') return config.base
    return `${config.base}${path.replace(/^\/+/, '')}`
  }

  const toHref = (href: string): string => {
    if (EXTERNAL.test(href) || href.startsWith('#') || !href.startsWith('/')) return href
    return toAbsolute(href)
  }

  const rewriteUrl = (raw: string, file: string): string => {
    const value = raw.trim()
    if (!value || value.startsWith('#') || EXTERNAL.test(value)) return raw
    const dir = pageDir(file)
    if (!dir) return raw
    const url = new URL(value, `http://ew.local${dir}`)
    return `${toAbsolute(url.pathname)}${url.search}${url.hash}`
  }

  const replaceComponents = (html: string): string => {
    let result = html
    for (const [name, link] of Object.entries(options.components ?? {})) {
      const pattern = new RegExp(`<${name}\\b([^>]*?)\\/?>`, 'g')
      result = result.replace(pattern, (_match, attrs: string) => {
        const text = LABEL_ATTR.exec(attrs)?.[1] ?? link.text ?? name
        const className = link.className ?? 'ew-content-link'
        const target = link.external ? ' target="_blank" rel="noopener"' : ''
        return `<a class="${className}" href="${toHref(link.href)}"${target}>${text}</a>`
      })
    }
    return result
  }

  const rewriteAttributes = (html: string, file: string): string =>
    html.replace(LINK_ATTR, (_match, prefix: string, double: string, single: string) => {
      const value = double ?? single ?? ''
      const quote = double !== undefined ? '"' : "'"
      return `${prefix}${quote}${rewriteUrl(value, file)}${quote}`
    })

  const walk = (tokens: HtmlToken[], file: string): void => {
    for (const token of tokens) {
      if (token.type === 'html_block' || token.type === 'html_inline') {
        token.content = rewriteAttributes(replaceComponents(token.content), file)
      }
      if (token.children?.length) walk(token.children, file)
    }
  }

  const installRenderer = (md: MarkdownIt, rule: 'link_open' | 'image'): void => {
    const original = md.renderer.rules[rule]
    md.renderer.rules[rule] = (tokens, index, opts, env, self) => {
      const token = tokens[index] as unknown as HtmlToken
      const attr = rule === 'image' ? 'src' : 'href'
      const value = token.attrGet(attr)
      if (value) token.attrSet(attr, rewriteUrl(value, String(env?.file ?? '')))
      return original
        ? original(tokens, index, opts, env, self)
        : self.renderToken(tokens, index, opts)
    }
  }

  return {
    name: 'ew-solid-press:content',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved
    },
    markdownIt(md) {
      md.core.ruler.push('ew_solid_press_content', state => {
        walk(state.tokens as unknown as HtmlToken[], String(state.env?.file ?? ''))
      })
      installRenderer(md, 'link_open')
      installRenderer(md, 'image')
    },
  }
}