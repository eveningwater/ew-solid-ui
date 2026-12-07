export type RouteParams = Record<string, string>

const split = (path: string) => path.replace(/\/+$/, '').split('/').filter(Boolean)

/**
 * 简单路径匹配：支持 :id 参数与末尾 * 通配。
 * 返回参数对象，不匹配返回 null。
 */
export function matchSegments(pattern: string, pathname: string): RouteParams | null {
  const source = split(pattern)
  const target = split(pathname)
  const params: RouteParams = {}

  for (let index = 0; index < source.length; index += 1) {
    const segment = source[index]
    if (segment === '*') return params
    const value = target[index]
    if (value === undefined) return null
    if (segment.startsWith(':')) {
      params[segment.slice(1)] = decodeURIComponent(value)
      continue
    }
    if (segment !== value) return null
  }

  return source.length === target.length ? params : null
}

/** 路由评分：静态段越多越精确，用于选择最深匹配 */
export function routeScore(pattern: string): number {
  return split(pattern).reduce((score, segment) => {
    if (segment.startsWith(':')) return score + 1
    if (segment === '*') return score
    return score + 10
  }, 0)
}