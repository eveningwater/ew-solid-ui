import type { JSX } from 'solid-js'
import type { BreadcrumbItem, MenuItem } from 'ew-solid-ui'
import type { AdminUser, Auth } from '../createAuth'

export interface AdminRouteMeta {
  /** 菜单与面包屑文案 */
  title: string
  icon?: JSX.Element
  /** 不在菜单中展示 */
  hidden?: boolean
  /** 需要任意一个角色 */
  roles?: string[]
  /** 需要任意一个权限 */
  permissions?: string[]
}

export interface AdminRoute {
  /** 以 / 开头表示绝对路径，否则拼接在父路径后；空字符串表示索引路由 */
  path: string
  meta?: AdminRouteMeta
  children?: AdminRoute[]
}

interface FlatRoute {
  path: string
  meta: AdminRouteMeta
  chain: { path: string; meta: AdminRouteMeta }[]
}

/** 拼接父子路由路径，子路径以 / 开头时视为绝对路径 */
export function joinAdminPath(parent: string, child: string): string {
  if (child.startsWith('/')) return child
  const base = parent.replace(/\/+$/, '')
  if (!child) return base || '/'
  return `${base}/${child}`.replace(/\/{2,}/g, '/')
}

function flattenRoutes(
  routes: AdminRoute[],
  parent = '',
  chain: { path: string; meta: AdminRouteMeta }[] = [],
): FlatRoute[] {
  return routes.flatMap(route => {
    const path = joinAdminPath(parent, route.path)
    const nextChain = route.meta ? [...chain, { path, meta: route.meta }] : chain
    const current =
      route.meta && route.path !== '*' ? [{ path, meta: route.meta, chain: nextChain }] : []
    const nested = route.children ? flattenRoutes(route.children, path, nextChain) : []
    return [...current, ...nested]
  })
}

/** 支持 /users/:id 与 * 通配的简单路径匹配 */
export function matchAdminPath(pattern: string, pathname: string): boolean {
  const normalize = (value: string) => value.replace(/\/+$/, '') || '/'
  const target = normalize(pathname)
  const source = normalize(pattern)
  if (source === target) return true
  if (!source.includes(':') && !source.includes('*')) return false
  const regexp = new RegExp(
    `^${source
      .split('/')
      .map(segment => {
        if (segment === '*') return '.*'
        if (segment.startsWith(':')) return '[^/]+'
        return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      })
      .join('/')}/?$`,
  )
  return regexp.test(target)
}

function allowed(meta: AdminRouteMeta | undefined, auth: Auth): boolean {
  if (!meta) return true
  return auth.hasRole(meta.roles) && auth.hasPermission(meta.permissions)
}

/** 判断当前登录用户是否满足路由的角色 / 权限要求 */
export function isAdminRouteAllowed(meta: AdminRouteMeta | undefined, auth: Auth): boolean {
  return allowed(meta, auth)
}

/** 根据路由表生成菜单项，自动跳过 hidden / 通配 / 无权限路由 */
export function adminMenuItems(routes: AdminRoute[], auth?: Auth): MenuItem[] {
  const walk = (list: AdminRoute[], parent = ''): MenuItem[] =>
    list.flatMap(route => {
      if (!route.meta || route.meta.hidden || route.path === '*' || route.path === '') {
        return route.children ? walk(route.children, joinAdminPath(parent, route.path)) : []
      }
      if (auth && !allowed(route.meta, auth)) return []
      const children = route.children ? walk(route.children, joinAdminPath(parent, route.path)) : []
      return [
        {
          key: joinAdminPath(parent, route.path),
          label: route.meta.title,
          icon: route.meta.icon,
          children: children.length ? children : undefined,
        },
      ]
    })
  return walk(routes)
}

/** 根据路径生成面包屑；最后一级不绑定跳转 */
export function adminBreadcrumbs(
  routes: AdminRoute[],
  pathname: string,
  options: { home?: BreadcrumbItem; onNavigate?: (path: string) => void } = {},
): BreadcrumbItem[] {
  const flat = flattenRoutes(routes).filter(route => matchAdminPath(route.path, pathname))
  const longest = flat.sort((a, b) => b.path.length - a.path.length)[0]
  if (!longest) return options.home ? [options.home] : []

  const items: BreadcrumbItem[] = longest.chain.map((entry, index) => {
    const isLast = index === longest.chain.length - 1
    return {
      title: entry.meta.title,
      onClick:
        isLast || !options.onNavigate ? undefined : () => options.onNavigate?.(entry.path),
    }
  })
  return options.home ? [options.home, ...items] : items
}

/** 查找路径对应的最深路由元信息 */
export function adminRouteMeta(routes: AdminRoute[], pathname: string): AdminRouteMeta | undefined {
  return flattenRoutes(routes)
    .filter(route => matchAdminPath(route.path, pathname))
    .sort((a, b) => b.path.length - a.path.length)[0]?.meta
}

export type { AdminUser }
