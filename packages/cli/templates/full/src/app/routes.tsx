import type { Component } from 'solid-js'
import { Icon } from 'ew-solid-ui'
import type { AdminRouteMeta } from '@/admin/router'
import { t } from '@/i18n'
import Analytics from '@/pages/Analytics'
import Dashboard from '@/pages/Dashboard'
import Notifications from '@/pages/Notifications'
import OrderDetail from '@/pages/OrderDetail'
import Orders from '@/pages/Orders'
import ProductForm from '@/pages/ProductForm'
import Products from '@/pages/Products'
import Profile from '@/pages/Profile'
import Settings from '@/pages/Settings'
import UserDetail from '@/pages/UserDetail'
import UserForm from '@/pages/UserForm'
import Users from '@/pages/Users'
import { matchSegments, routeScore, type RouteParams } from './match'

export interface AppRouteMeta extends AdminRouteMeta {
  /** 列表页开启后，切走再切回会保留筛选条件与滚动位置 */
  keepAlive?: boolean
}

export type RouteComponent = Component<{ params: RouteParams }>

export interface AppRoute {
  path: string
  meta: AppRouteMeta
  component: RouteComponent
}

export interface MatchedRoute extends AppRoute {
  pathname: string
  params: RouteParams
}

export const homePath = '/dashboard'

/**
 * 路由表在运行时生成：语言切换时菜单、面包屑、页签文案会一起更新。
 * meta.permissions / roles 同时驱动菜单过滤与页面级 403 拦截。
 */
export function createAppRoutes(): AppRoute[] {
  return [
    {
      path: homePath,
      meta: { title: t('menu.dashboard'), icon: <Icon name="grid" size="sm" />, keepAlive: true },
      component: Dashboard,
    },
    {
      path: '/analytics',
      meta: { title: t('menu.analytics'), icon: <Icon name="chart" size="sm" />, keepAlive: true },
      component: Analytics,
    },
    {
      path: '/orders',
      meta: {
        title: t('menu.orders'),
        icon: <Icon name="receipt" size="sm" />,
        permissions: ['order:read'],
        keepAlive: true,
      },
      component: Orders,
    },
    {
      path: '/orders/:id',
      meta: { title: t('orders.detail'), hidden: true, permissions: ['order:read'] },
      component: OrderDetail,
    },
    {
      path: '/products',
      meta: {
        title: t('menu.products'),
        icon: <Icon name="package" size="sm" />,
        permissions: ['product:read'],
        keepAlive: true,
      },
      component: Products,
    },
    {
      path: '/products/new',
      meta: { title: t('products.new'), hidden: true, permissions: ['product:write'] },
      component: ProductForm,
    },
    {
      path: '/products/:id/edit',
      meta: { title: t('products.edit'), hidden: true, permissions: ['product:write'] },
      component: ProductForm,
    },
    {
      path: '/users',
      meta: {
        title: t('menu.users'),
        icon: <Icon name="users" size="sm" />,
        permissions: ['user:read'],
        keepAlive: true,
      },
      component: Users,
    },
    {
      path: '/users/new',
      meta: { title: t('users.new'), hidden: true, permissions: ['user:write'] },
      component: UserForm,
    },
    {
      path: '/users/:id/edit',
      meta: { title: t('users.edit'), hidden: true, permissions: ['user:write'] },
      component: UserForm,
    },
    {
      path: '/users/:id',
      meta: { title: t('users.detail'), hidden: true, permissions: ['user:read'] },
      component: UserDetail,
    },
    {
      path: '/notifications',
      meta: {
        title: t('menu.notifications'),
        icon: <Icon name="bell" size="sm" />,
        permissions: ['notification:read'],
        keepAlive: true,
      },
      component: Notifications,
    },
    {
      path: '/settings',
      meta: {
        title: t('menu.settings'),
        icon: <Icon name="settings" size="sm" />,
        permissions: ['setting:write'],
      },
      component: Settings,
    },
    {
      path: '/profile',
      meta: { title: t('menu.profile'), hidden: true },
      component: Profile,
    },
  ]
}

/** 找出与当前地址最匹配的路由，同时解析 :id 等参数 */
export function matchRoute(routes: AppRoute[], pathname: string): MatchedRoute | undefined {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  let best: { route: AppRoute; params: RouteParams; score: number } | undefined

  for (const route of routes) {
    const params = matchSegments(route.path, normalized)
    if (!params) continue
    const score = routeScore(route.path) + (route.path === normalized ? 100 : 0)
    if (!best || score > best.score) best = { route, params, score }
  }

  if (!best) return undefined
  return { ...best.route, pathname: normalized, params: best.params }
}