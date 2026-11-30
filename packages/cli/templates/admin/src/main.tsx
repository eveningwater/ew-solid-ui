import { render } from 'solid-js/web'
import { Icon, LocaleProvider, zhCN } from 'ew-solid-ui'
import { AdminFooter, AdminProvider, createAuth } from '@/admin'
import { AdminRouter, type AdminRoute } from '@/admin/router'

import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
// @analytics:start
import 'ew-solid-charts/styles.css'
// @analytics:end
import '@/admin/admin.css'
import './styles.css'

import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import UserForm from './pages/UserForm'
import UserDetail from './pages/UserDetail'
import Settings from './pages/Settings'
// @analytics:start
import Analytics from './pages/Analytics'
// @analytics:end

/** 演示登录：admin / 123456。接入后端时替换 onSignIn */
const auth = createAuth({
  storageKey: 'ew-admin-auth',
  onSignIn: values =>
    values.username === 'admin' && values.password === '123456'
      ? { name: 'Admin', roles: ['admin'], permissions: ['user:delete'] }
      : null,
})

function App() {
  const routes: AdminRoute[] = [
    {
      path: '/dashboard',
      meta: { title: '仪表盘', icon: <Icon name="grid" size="sm" /> },
      component: Dashboard,
    },
    // @analytics:start
    {
      path: '/analytics',
      meta: { title: '数据分析', icon: <Icon name="chart" size="sm" /> },
      component: Analytics,
    },
    // @analytics:end
    {
      path: '/users',
      meta: { title: '用户管理', icon: <Icon name="user" size="sm" /> },
      component: Users,
    },
    { path: '/users/new', meta: { title: '新建用户', hidden: true }, component: UserForm },
    { path: '/users/:id/edit', meta: { title: '编辑用户', hidden: true }, component: UserForm },
    { path: '/users/:id', meta: { title: '用户详情', hidden: true }, component: UserDetail },
    {
      path: '/settings',
      meta: { title: '系统设置', icon: <Icon name="settings" size="sm" /> },
      component: Settings,
    },
  ]

  return (
    <AdminRouter
      routes={routes}
      auth={auth}
      homePath="/dashboard"
      loginExtra={<span>演示账号：admin / 123456</span>}
      layout={{
        title: 'EW Admin',
        logo: <Icon name="layers" size="md" />,
        siderWidth: 224,
        footer: <AdminFooter copyright="MIT License · ew-solid-ui" />,
      }}
    />
  )
}

render(
  () => (
    <LocaleProvider locale={zhCN}>
      <AdminProvider>
        <App />
      </AdminProvider>
    </LocaleProvider>
  ),
  document.getElementById('root')!,
)
