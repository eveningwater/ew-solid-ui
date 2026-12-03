import type { RouteRecord } from '../types'

/** 去掉 base 前缀，得到站点内路径 */
export const stripBase = (pathname: string, base: string): string => {
  if (base === '/') return pathname
  return pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname
}

/** 统一成无尾斜杠形式，根路径保留 / */
export const normalizePath = (pathname: string): string => {
  const withoutTrailing = pathname.replace(/\/+$/, '')
  return withoutTrailing || '/'
}

export const matchRoute = (routes: RouteRecord[], pathname: string): RouteRecord | undefined => {
  const target = normalizePath(pathname)
  return (
    routes.find(route => route.path === target) ??
    routes.find(route => normalizePath(route.path) === target)
  )
}

export const withBase = (base: string, path: string): string =>
  `${base}${path.replace(/^\/+/, '')}`.replace(/([^:]\/)\/+/g, '$1')

/** 语言切换：把当前路径映射到目标语言的同路径（不存在则回退到目标语言首页） */
export const alternateLocalePath = (
  routes: RouteRecord[],
  current: RouteRecord,
  targetLocaleBase: string,
  currentLocaleBase: string,
): string => {
  const relative = current.path.startsWith(currentLocaleBase)
    ? current.path.slice(currentLocaleBase.length)
    : current.path.replace(/^\//, '')
  const candidate = normalizePath(`${targetLocaleBase}${relative}`)
  const exists = routes.some(route => normalizePath(route.path) === candidate)
  return exists ? candidate : normalizePath(targetLocaleBase)
}