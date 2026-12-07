import { For, Show, createEffect, createMemo, createSignal } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Navigate, useLocation, useNavigate } from '@solidjs/router'
import { Button, Icon, type MenuItem } from 'ew-solid-ui'
import {
  AdminFooter,
  AdminLayout,
  ExceptionPage,
  LoginPage,
  type AdminTab,
} from '@/admin'
import {
  adminBreadcrumbs,
  adminMenuItems,
  adminRouteMeta,
  isAdminRouteAllowed,
} from '@/admin/router'
import { auth, useAuth } from '@/auth'
import { createQuery } from '@/data/query'
import { t } from '@/i18n'
import { fetchUnreadCount } from '@/services/notifications'
import { createAppRoutes, homePath, matchRoute, type RouteComponent } from './routes'
import type { RouteParams } from './match'
import { setTheme, themeId, themeOptions } from './theme'
import { stripBase } from './base'

interface CachedView {
  key: string
  component: RouteComponent
  params: RouteParams
}

/** 顶栏消息铃铛：未读数走同一套查询缓存 */
function NotificationBell() {
  const navigate = useNavigate()
  const unread = createQuery(() => 'notifications:unread', fetchUnreadCount, { staleTime: 10_000 })

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t('menu.notifications')}
      title={t('menu.notifications')}
      onClick={() => navigate('/notifications')}
    >
      <span class="ew-full-bell">
        <Icon name="bell" size="sm" />
        <Show when={unread.data()?.count}>{(count: () => number) => (
          <span class="ew-full-bell__count">{count() > 99 ? '99+' : count()}</span>
        )}</Show>
      </span>
    </Button>
  )
}

function GuestView() {
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = () => stripBase(location.pathname)

  return (
    <Show when={pathname() === '/login'} fallback={<Navigate href="/login" />}>
      <LoginPage
        auth={auth}
        title="EW Full"
        subtitle={t('login.subtitle')}
        logo={<Icon name="layers" size="lg" />}
        extra={<span>{t('login.demo')}</span>}
        onSuccess={() => navigate(homePath, { replace: true })}
      />
    </Show>
  )
}

/**
 * 后台外壳：手动匹配路由，负责
 * 1. 登录拦截与 403 / 404
 * 2. 菜单 / 面包屑 / 多页签联动
 * 3. keep-alive：列表页切走不卸载，筛选与滚动位置都保留
 */
function Shell() {
  const current = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const routes = createMemo(() => createAppRoutes())
  const [tabKeys, setTabKeys] = createSignal<string[]>([homePath])
  const [cached, setCached] = createSignal<CachedView[]>([])
  const pathname = createMemo(() => stripBase(location.pathname))

  const matched = createMemo(() => matchRoute(routes(), pathname()))
  const allowed = createMemo(() => {
    const route = matched()
    return route ? isAdminRouteAllowed(route.meta, current) : false
  })
  const navItems = createMemo(() => adminMenuItems(routes(), current))
  const breadcrumb = createMemo(() =>
    adminBreadcrumbs(routes(), pathname(), {
      home: { title: t('common.home') },
      onNavigate: path => navigate(path),
    }),
  )

  /** 详情页高亮对应列表菜单 */
  const selectedKey = createMemo(() => {
    const path = pathname()
    const keys: string[] = []
    const walk = (items: MenuItem[]) => {
      for (const item of items) {
        keys.push(item.key)
        if (item.children?.length) walk(item.children)
      }
    }
    walk(navItems())

    let best = ''
    for (const key of keys) {
      if ((path === key || path.startsWith(`${key}/`)) && key.length > best.length) best = key
    }
    return best || path
  })

  const tabs = (): AdminTab[] =>
    tabKeys().map(key => ({
      key,
      label: adminRouteMeta(routes(), key)?.title ?? key,
      closable: key !== homePath,
    }))

  // 记录页签与 keep-alive 视图
  createEffect(() => {
    const route = matched()
    if (!route || !isAdminRouteAllowed(route.meta, current)) return
    const key = pathname()

    setTabKeys(prev => (prev.includes(key) ? prev : [...prev, key]))
    if (!route.meta.keepAlive) return
    setCached(prev =>
      prev.some(view => view.key === key)
        ? prev
        : [...prev, { key, component: route.component, params: route.params }],
    )
  })

  // 滚动位置恢复：每个路径单独记录
  const scrollPositions = new Map<string, number>()
  let lastPath = ''
  createEffect(() => {
    const path = pathname()
    if (lastPath && lastPath !== path) scrollPositions.set(lastPath, window.scrollY)
    lastPath = path
    requestAnimationFrame(() => window.scrollTo({ top: scrollPositions.get(path) ?? 0 }))
  })

  const closeTab = (key: string) => {
    if (key === homePath) return
    const list = tabKeys()
    const index = list.indexOf(key)
    const next = list.filter(item => item !== key)
    setTabKeys(next)
    if (pathname() !== key) return
    navigate(next[index] ?? next[index - 1] ?? homePath)
  }

  const signOut = () => {
    setCached([])
    setTabKeys([homePath])
    current.signOut()
    navigate('/login', { replace: true })
  }

  const onUserAction = (key: string) => {
    if (key === 'signOut') {
      signOut()
      return
    }
    if (key === 'profile') navigate('/profile')
    if (key === 'settings') navigate('/settings')
  }

  const plainRoute = createMemo(() => {
    const route = matched()
    if (!route || route.meta.keepAlive) return undefined
    return isAdminRouteAllowed(route.meta, current) ? route : undefined
  })

  return (
    <AdminLayout
      title="EW Full"
      logo={<Icon name="layers" size="md" />}
      navItems={navItems()}
      selectedKey={selectedKey()}
      onNavigate={key => navigate(key)}
      breadcrumb={breadcrumb()}
      headerExtra={<NotificationBell />}
      user={current.user()}
      onUserAction={onUserAction}
      tabs={tabs()}
      activeTabKey={pathname()}
      onTabChange={key => navigate(key)}
      onTabClose={closeTab}
      themes={themeOptions}
      themeId={themeId()}
      onThemeChange={setTheme}
      footer={<AdminFooter copyright="MIT License · ew-solid-ui" />}
    >
      {/* 非缓存页：进入即挂载，离开即销毁 */}
      <Show when={plainRoute()} keyed>
        {route => <Dynamic component={route.component} params={route.params} />}
      </Show>

      {/* 缓存页：只挂载一次，切换时用 display 控制显隐 */}
      <For each={cached()}>
        {view => (
          <div
            class="ew-full-view"
            style={{ display: view.key === pathname() ? undefined : 'none' }}
          >
            <Dynamic component={view.component} params={view.params} />
          </div>
        )}
      </For>

      <Show when={!matched()}>
        <ExceptionPage status={404} onHome={() => navigate(homePath)} />
      </Show>

      <Show when={matched() && !allowed()}>
        <ExceptionPage status={403} onHome={() => navigate(homePath)} />
      </Show>
    </AdminLayout>
  )
}

export default function AppShell() {
  const location = useLocation()

  return (
    <Show when={auth.isAuthenticated()} fallback={<GuestView />}>
      <Show when={stripBase(location.pathname) !== '/login'} fallback={<Navigate href={homePath} />}>
        <Shell />
      </Show>
    </Show>
  )
}