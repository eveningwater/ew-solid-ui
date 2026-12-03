import type { RouteRecord, SidebarItem, ThemeConfig } from '../types'
import { normalizePath } from './router'

/** 相对语言前缀的路径，用于匹配 themeConfig.sidebar 的 key */
export const relativeToLocale = (path: string, localeBase: string): string => {
  const base = normalizePath(localeBase)
  if (base === '/') return path
  // 语言首页的路径是不带尾斜杠的 /zh，需要与 /zh/guide 一起处理
  if (path !== base && !path.startsWith(`${base}/`)) return path
  return normalizePath(path.slice(base.length)) || '/'
}

/** 把侧栏条目按展示顺序拍平成链接列表，忽略分组标题 */
const flattenLinks = (items: SidebarItem[], result: string[] = []): string[] => {
  for (const item of items) {
    if (item.link?.startsWith('/')) result.push(item.link)
    if (item.items?.length) flattenLinks(item.items, result)
  }
  return result
}

/** 把侧栏里的语言内链接补全前缀，与路由路径对齐 */
const absoluteLink = (link: string, localeBase: string): string => {
  const base = normalizePath(localeBase)
  const normalized = normalizePath(link)
  if (base === '/' || normalized === base || normalized.startsWith(`${base}/`)) return normalized
  return normalizePath(`${base}${normalized}`)
}

export interface DocSiblings {
  prev?: RouteRecord
  next?: RouteRecord
}

/**
 * 计算文档页的上一页/下一页：
 * 优先使用当前 sidebar 分组的配置顺序，没有配置时回退到按路径排序的文档路由。
 */
export const resolvePrevNext = (
  themeConfig: ThemeConfig,
  routes: RouteRecord[],
  route: RouteRecord,
  localeBase: string,
): DocSiblings => {
  const siblings = routes.filter(item => item.locale === route.locale && item.layout === 'doc')
  const byPath = new Map(siblings.map(item => [normalizePath(item.path), item]))
  const current = normalizePath(route.path)

  const configured = themeConfig.sidebar ?? {}
  const relative = relativeToLocale(route.path, localeBase)
  const key = Object.keys(configured)
    .sort((a, b) => b.length - a.length)
    .find(
      item =>
        relative.startsWith(item.replace(/\/+$/, '') + '/') ||
        relative === item.replace(/\/+$/, ''),
    )
  const value = key ? configured[key] : undefined

  let order = [...byPath.keys()]
  if (Array.isArray(value)) {
    const listed = flattenLinks(value)
      .map(link => absoluteLink(link, localeBase))
      .filter(path => byPath.has(path))
    // 只有当前页面也在该分组里时才采用侧栏顺序，避免跨分组时丢失翻页
    if (listed.includes(current)) order = listed
  }

  const index = order.indexOf(current)
  return {
    prev: index > 0 ? byPath.get(order[index - 1]) : undefined,
    next: index >= 0 ? byPath.get(order[index + 1]) : undefined,
  }
}