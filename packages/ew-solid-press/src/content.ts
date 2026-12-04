import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import matter from 'gray-matter'
import type { ContentScan, ResolvedDocsConfig, RouteRecord, SearchDoc } from './types'

const MD_EXT = /\.md$/i
const TSX_EXT = /\.tsx$/i
const ENTRY_ID = /^\s{2,}id:\s*['"]([\w-]+)['"]/gm

const walk = (dir: string, result: string[] = []): string[] => {
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name)
    if (statSync(full).isDirectory()) walk(full, result)
    else result.push(full)
  }
  return result
}

const normalizeRoute = (path: string): string => {
  const normalized = `/${path}`.replace(/\/+/g, '/').replace(/\/$/, '')
  return normalized || '/'
}

const humanize = (id: string): string =>
  id
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

const stripMarkdown = (input: string): string =>
  input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[#>*`_~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const firstHeading = (raw: string): string | undefined => {
  const match = raw.match(/^#\s+(.+)$/m)
  return match ? stripMarkdown(match[1]) : undefined
}

/** 把文件路径转换成站点根相对路径，供动态 import 使用 */
const toSiteRelative = (config: ResolvedDocsConfig, file: string): string =>
  `/${relative(config.root, file).split(sep).join('/')}`

/**
 * 语言根目录的 index 是首页，其余 index 归到所在目录，例如 guide/index.md -> /guide，
 * 避免所有章节首页都被映射成站点根路由。
 * The locale root index is the home page; nested index files map to their own directory.
 */
const resolveRoutePath = (localeBase: string, relativePath: string): string => {
  const withoutIndex = relativePath === 'index' ? '' : relativePath.replace(/\/index$/i, '')
  return normalizeRoute(`${localeBase}${withoutIndex}`)
}

const scanComponentIds = (file: string): string[] => {
  const source = readFileSync(file, 'utf-8')
  const ids = new Set<string>()
  for (const match of source.matchAll(ENTRY_ID)) ids.add(match[1])
  return [...ids]
}

/**
 * 扫描内容目录与组件数据目录，产出路由清单与开发期搜索文档。
 * 约定：
 * - content/<locale.dir>/**.md            -> layout: doc（可被 frontmatter 覆盖）
 * - content/<locale.dir>/**.tsx           -> layout: page
 * - <dataDir>/**.tsx 中 `id: 'xxx'` 的条目 -> layout: component，路由 routePrefix/xxx
 */
export const scanContent = (config: ResolvedDocsConfig): ContentScan => {
  const routes: RouteRecord[] = []
  const searchDocs: SearchDoc[] = []

  for (const locale of config.locales) {
    if (!existsSync(locale.absDir)) continue
    const files = walk(locale.absDir).sort()

    for (const file of files) {
      const rel = relative(locale.absDir, file).split(sep).join('/')
      const isMarkdown = MD_EXT.test(rel)
      const isPage = TSX_EXT.test(rel)
      if (!isMarkdown && !isPage) continue

      const withoutExt = rel.replace(MD_EXT, '').replace(TSX_EXT, '')
      const path = resolveRoutePath(locale.base, withoutExt)
      const source = readFileSync(file, 'utf-8')
      const frontmatter = isMarkdown ? matter(source).data : {}
      const layout = (frontmatter.layout as RouteRecord['layout']) ?? (isPage ? 'page' : 'doc')
      const title =
        (frontmatter.title as string | undefined) ??
        (isMarkdown ? firstHeading(matter(source).content) : undefined) ??
        humanize(withoutExt.split('/').pop() || 'Home')

      routes.push({
        path,
        locale: locale.key,
        layout,
        file: toSiteRelative(config, file),
        title,
        meta: frontmatter as Record<string, unknown>,
      })

      if (isMarkdown) {
        const body = matter(source).content
        searchDocs.push({
          id: `${locale.key}:${path}`,
          path,
          locale: locale.key,
          title: (frontmatter.title as string | undefined) ?? title,
          text: stripMarkdown(body).slice(0, 3000),
        })
      }
    }
  }

  const dataDir = resolve(config.root, config.componentDocs.dataDir)
  if (existsSync(dataDir)) {
    const dataFiles = walk(dataDir).filter(file => TSX_EXT.test(file))
    for (const file of dataFiles) {
      for (const id of scanComponentIds(file)) {
        for (const locale of config.locales) {
          const path = normalizeRoute(`${locale.base}${config.componentDocs.routePrefix}${id}`)
          routes.push({
            path,
            locale: locale.key,
            layout: 'component',
            file: toSiteRelative(config, file),
            id,
            title: humanize(id),
          })
          searchDocs.push({
            id: `${locale.key}:${path}`,
            path,
            locale: locale.key,
            title: humanize(id),
            text: `${humanize(id)} ${id}`,
          })
        }
      }
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.locale.localeCompare(b.locale))
  return { routes, searchDocs }
}

export const findRoute = (routes: RouteRecord[], path: string, locale?: string): RouteRecord | undefined =>
  routes.find(route => route.path === path && (locale ? route.locale === locale : true))