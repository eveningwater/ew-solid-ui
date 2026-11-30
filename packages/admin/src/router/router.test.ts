import { describe, expect, it, vi } from 'vitest'
import { createAuth } from '../createAuth'
import { adminBreadcrumbs, adminMenuItems, adminRouteMeta, type AdminRoute } from './helpers'

const routes: AdminRoute[] = [
  { path: '/dashboard', meta: { title: '仪表盘' } },
  {
    path: '/users',
    meta: { title: '用户管理', roles: ['admin'] },
    children: [{ path: ':id', meta: { title: '用户详情', hidden: true } }],
  },
  { path: '/login', meta: { title: '登录', hidden: true } },
  { path: '/docs', meta: { title: '文档', permissions: ['docs:read'] } },
]

describe('admin router helpers', () => {
  it('菜单跳过 hidden 与无权限路由', () => {
    const anonymous = createAuth({ storage: false })
    expect(adminMenuItems(routes).map(item => item.key)).toEqual([
      '/dashboard',
      '/users',
      '/docs',
    ])

    const admin = createAuth({
      storage: false,
      initialUser: { name: 'admin', roles: ['admin'], permissions: ['docs:read'] },
    })
    expect(adminMenuItems(routes, admin).map(item => item.key)).toEqual([
      '/dashboard',
      '/users',
      '/docs',
    ])

    const guest = createAuth({ storage: false, initialUser: { name: 'guest' } })
    expect(adminMenuItems(routes, guest).map(item => item.key)).toEqual(['/dashboard'])
  })

  it('面包屑按嵌套路由链生成', () => {
    const onNavigate = vi.fn()
    const items = adminBreadcrumbs(routes, '/users/1', { onNavigate })
    expect(items.map(item => item.title)).toEqual(['用户管理', '用户详情'])
    // 最后一级不绑定跳转，父级点击回到父路径
    expect(items[1].onClick).toBeUndefined()
    items[0].onClick?.({} as MouseEvent)
    expect(onNavigate).toHaveBeenCalledWith('/users')
  })

  it('按路径查找最深路由元信息', () => {
    expect(adminRouteMeta(routes, '/users/1')?.title).toBe('用户详情')
    expect(adminRouteMeta(routes, '/users')?.title).toBe('用户管理')
    expect(adminRouteMeta(routes, '/unknown')).toBeUndefined()
  })
})
