import { Show, createEffect, createMemo, createSignal, type Component, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import {
  Navigate,
  Router,
  useLocation,
  useNavigate,
  type RouteDefinition,
  type RouteSectionProps,
} from '@solidjs/router'
import { useLocale, type DropdownItem } from 'ew-solid-ui'
import { AdminLayout, type AdminLayoutProps, type AdminTab, type AdminThemeOption } from '../AdminLayout'
import { ExceptionPage } from '../ExceptionPage'
import { LoginPage } from '../LoginPage'
import type { AdminUser, Auth } from '../createAuth'
import {
  adminBreadcrumbs,
  adminMenuItems,
  adminRouteMeta,
  isAdminRouteAllowed,
  type AdminRoute as AdminRouteBase,
  type AdminRouteMeta,
} from './helpers'

export type { AdminRouteMeta }

export interface AdminRoute extends AdminRouteBase {
  component?: Component<RouteSectionProps>
}

export interface AdminRouterProps {
  routes: AdminRoute[]
  auth: Auth
  /** 登录页路径，默认 /login */
  loginPath?: string
  /** 登录后的首页，默认第一个可见菜单 */
  homePath?: string
  /** 关闭内置登录页与登录拦截 */
  login?: boolean
  /** 内置登录页下方的补充内容，例如演示账号提示 */
  loginExtra?: JSX.Element
  /** 透传给 AdminLayout 的属性（导航、面包屑、页签由路由接管） */
  layout?: Omit<AdminLayoutProps, 'navItems' | 'selectedKey' | 'breadcrumb' | 'children'>
  /** 部署在子路径时传入路由前缀，例如 /ew-solid-ui/admin/ */
  base?: string
}

function renderRouteComponent(route: AdminRoute, auth: Auth): RouteDefinition {
  const meta = route.meta
  const raw = route.component
  const needsGuard =
    !!meta && ((meta.roles?.length ?? 0) > 0 || (meta.permissions?.length ?? 0) > 0)

  const component =
    needsGuard && raw
      ? (section: RouteSectionProps) => (
          <Show
            when={isAdminRouteAllowed(meta, auth)}
            fallback={<ExceptionPage status={403} />}
          >
            <Dynamic component={raw} {...section} />
          </Show>
        )
      : raw

  return {
    path: route.path,
    component,
    children: route.children?.map(child => renderRouteComponent(child, auth)),
  }
}

function LoginRoute(props: {
  auth: Auth
  homePath: string
  title?: string
  logo?: JSX.Element
  extra?: JSX.Element
}) {
  const navigate = useNavigate()
  return (
    <Show when={!props.auth.isAuthenticated()} fallback={<Navigate href={props.homePath} />}>
      <LoginPage
        auth={props.auth}
        title={props.title}
        logo={props.logo}
        extra={props.extra}
        onSuccess={() => navigate(props.homePath, { replace: true })}
      />
    </Show>
  )
}

function NotFoundRoute(props: { homePath: string }) {
  const navigate = useNavigate()
  return <ExceptionPage status={404} onHome={() => navigate(props.homePath)} />
}

interface LayoutRouteProps {
  auth: Auth
  routes: AdminRoute[]
  loginPath: string
  homePath: string
  loginEnabled: boolean
  layout?: AdminRouterProps['layout']
  children?: JSX.Element
}

/** 布局路由：登录拦截 + 菜单/面包屑/页签自动维护 + 用户下拉 */
function LayoutRoute(props: LayoutRouteProps) {
  const t = useLocale()
  const location = useLocation()
  const navigate = useNavigate()

  const [tabs, setTabs] = createSignal<AdminTab[]>([])
  let initialized = false

  const navItems = createMemo(() => adminMenuItems(props.routes, props.auth))
  const breadcrumb = createMemo(() =>
    adminBreadcrumbs(props.routes, location.pathname, {
      onNavigate: path => navigate(path),
    }),
  )

  createEffect(() => {
    const pathname = location.pathname
    if (!initialized) {
      initialized = true
      setTabs([
        {
          key: props.homePath,
          label: adminRouteMeta(props.routes, props.homePath)?.title ?? t.admin.home,
          closable: false,
        },
      ])
    }
    if (pathname === props.loginPath) return
    const meta = adminRouteMeta(props.routes, pathname)
    if (!meta) return
    setTabs(prev =>
      prev.some(tab => tab.key === pathname)
        ? prev
        : [...prev, { key: pathname, label: meta.title, closable: pathname !== props.homePath }],
    )
  })

  const closeTab = (key: string) => {
    if (key === props.homePath) return
    const list = tabs()
    const index = list.findIndex(tab => tab.key === key)
    const next = list.filter(tab => tab.key !== key)
    setTabs(next)
    if (location.pathname !== key) return
    const fallback = next[index] ?? next[index - 1] ?? next[0]
    navigate(fallback ? fallback.key : props.homePath)
  }

  const onUserAction = (key: string) => {
    props.layout?.onUserAction?.(key)
    if (key !== 'signOut') return
    props.auth.signOut()
    navigate(props.loginPath, { replace: true })
  }

  const layoutProps = () => props.layout

  return (
    <Show
      when={props.loginEnabled ? props.auth.isAuthenticated() : true}
      fallback={<Navigate href={props.loginPath} />}
    >
      <AdminLayout
        {...layoutProps()}
        navItems={navItems()}
        selectedKey={location.pathname}
        breadcrumb={breadcrumb()}
        onNavigate={key => navigate(key)}
        user={layoutProps()?.user === undefined ? props.auth.user() : layoutProps()?.user}
        onUserAction={onUserAction}
        tabs={tabs()}
        activeTabKey={location.pathname}
        onTabChange={key => navigate(key)}
        onTabClose={closeTab}
      >
        {props.children}
      </AdminLayout>
    </Show>
  )
}

/**
 * 一站式后台路由：内置登录页、登录拦截、权限校验、菜单/面包屑/页签联动。
 * 需要安装可选依赖 @solidjs/router。
 */
export function AdminRouter(props: AdminRouterProps) {
  const loginEnabled = () => props.login !== false
  const loginPath = () => props.loginPath ?? '/login'

  // 去掉末尾斜杠，否则 base="/admin/" 拼上 "/dashboard" 会得到 /admin//dashboard
  // Strip trailing slashes, otherwise base="/admin/" plus "/dashboard" yields /admin//dashboard
  const base = () => (props.base ?? '/').replace(/\/+$/, '') || '/'

  const menuItems = createMemo(() => adminMenuItems(props.routes, props.auth))
  const homePath = () => props.homePath ?? menuItems()[0]?.key ?? '/'

  const definitions = createMemo<RouteDefinition[]>(() => {
    const children = props.routes.map(route => renderRouteComponent(route, props.auth))
    children.push({
      path: '*',
      component: () => <NotFoundRoute homePath={homePath()} />,
    })

    const result: RouteDefinition[] = [
      {
        path: '/',
        component: (section: RouteSectionProps) => (
          <LayoutRoute
            auth={props.auth}
            routes={props.routes}
            loginPath={loginPath()}
            homePath={homePath()}
            loginEnabled={loginEnabled()}
            layout={props.layout}
          >
            {section.children}
          </LayoutRoute>
        ),
        children,
      },
    ]

    if (loginEnabled()) {
      result.unshift({
        path: loginPath(),
        component: () => (
          <LoginRoute
            auth={props.auth}
            homePath={homePath()}
            title={typeof props.layout?.title === 'string' ? props.layout.title : undefined}
            logo={props.layout?.logo}
            extra={props.loginExtra}
          />
        ),
      })
    }

    return result
  })

  return <Router base={base()}>{definitions()}</Router>
}

export {
  adminBreadcrumbs,
  adminMenuItems,
  adminRouteMeta,
  isAdminRouteAllowed,
} from './helpers'
export type { AdminThemeOption, AdminUser, DropdownItem }
