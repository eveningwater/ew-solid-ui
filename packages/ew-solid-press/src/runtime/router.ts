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

/**
 * 当前语言内的站内链接：自动补上语言前缀。
 * 外部链接、锚点、已带任一语言前缀的路径保持原样。
 */
export const localeLink = (
  path: string,
  localeBase: string,
  locales: { base: string }[] = [],
): string => {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const base = normalizePath(localeBase)
  if (base === '/') return path
  if (path === base || path.startsWith(`${base}/`)) return path
  const explicit = locales.some(item => {
    const other = normalizePath(item.base)
    return other !== '/' && (path === other || path.startsWith(`${other}/`))
  })
  return explicit ? path : `${base}${path}`
}

/** 语言切换：把当前路径映射到目标语言的同路径（不存在则回退到目标语言首页） */
export const alternateLocalePath = (
  routes: RouteRecord[],
  current: RouteRecord,
  targetLocaleBase: string,
  currentLocaleBase: string,
): string => {
  const currentBase = normalizePath(currentLocaleBase)
  const targetBase = normalizePath(targetLocaleBase)
  // 先把 base 统一成无尾斜杠，避免 /zh 与 /zh/ 比较失败后把 "zh" 当成页面路径
  const relative =
    normalizePath(current.path) === currentBase
      ? ''
      : currentBase === '/'
        ? current.path
        : current.path.startsWith(`${currentBase}/`)
          ? current.path.slice(currentBase.length)
          : current.path
  // 根语言的 base 是 /，直接拼接会得到 //guide/start，需要先剔除
  const candidate = normalizePath(`${targetBase === '/' ? '' : targetBase}${relative}` || '/')
  const exists = routes.some(route => normalizePath(route.path) === candidate)
  return exists ? candidate : targetBase
}