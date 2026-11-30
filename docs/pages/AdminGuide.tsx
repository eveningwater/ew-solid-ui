import { CodeBlock } from 'ew-solid-ui'
import type { Lang } from '../types'

const INSTALL_CODE = `# 方式一：CLI 生成项目（推荐）
pnpm create ew-solid-ui my-admin
# 或 npm create ew-solid-ui@latest my-admin
# 加 --no-charts 则不生成图表页与 echarts 依赖

cd my-admin
pnpm install
pnpm dev            # 演示账号 admin / 123456

# 生成的项目把后台方案源码放在 src/admin，import 走 @/admin，可直接修改

# 方式二：在本仓库跑示例
pnpm install
pnpm dev:admin`

const INSTALL_NOTE = `# 后台方案不发 npm，CLI 安装的是模板
# 需要手动接入已有项目时，复制 packages/admin 并保持包名 ew-solid-ui-admin
pnpm add ew-solid-ui ew-solid-pro ew-solid-bits ew-solid-charts
pnpm add @solidjs/router`

const SETUP_CODE = `import { LocaleProvider, ThemeProvider, enUS, zhCN } from 'ew-solid-ui'
import { Toasts, ConfirmHost, Notifications } from 'ew-solid-ui'
import { AdminProvider } from 'ew-solid-ui-admin'

import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-ui-admin/styles.css'

export function Root(props: { locale?: 'zh' | 'en' }) {
  return (
    <ThemeProvider>
      <LocaleProvider locale={props.locale === 'en' ? enUS : zhCN}>
        <AdminProvider>
          <App />
        </AdminProvider>
        <Toasts />
        <ConfirmHost />
        <Notifications />
      </LocaleProvider>
    </ThemeProvider>
  )
}`

const ROUTER_CODE = `import { createAuth } from 'ew-solid-ui-admin'
import { AdminRouter, type AdminRoute } from 'ew-solid-ui-admin/router'

const auth = createAuth({
  storageKey: 'demo-auth',
  onSignIn: async ({ username, password }) =>
    username === 'admin' && password === '123456'
      ? { name: 'Admin', roles: ['admin'], permissions: ['user:delete'] }
      : null,
})

const routes: AdminRoute[] = [
  {
    path: '/dashboard',
    meta: { title: 'Dashboard', icon: <Icon name="grid" size="sm" /> },
    component: Dashboard,
  },
  {
    path: '/users',
    meta: { title: 'Users', icon: <Icon name="user" size="sm" /> },
    component: UsersPage,
  },
  { path: '/users/new', meta: { title: 'New user', hidden: true }, component: UserForm },
  { path: '/users/:id', meta: { title: 'User detail', hidden: true }, component: UserDetail },
  {
    path: '/system',
    meta: { title: 'System', roles: ['admin'] },
    component: SystemPage,
  },
]

<AdminRouter
  routes={routes}
  auth={auth}
  homePath="/dashboard"
  layout={{ title: 'EW Admin', logo: <Icon name="layers" size="md" /> }}
/>`

const LAYOUT_CODE = `import { AdminLayout } from 'ew-solid-ui-admin'

// 不依赖路由：导航、高亮、面包屑、页签全部由 props 驱动
<AdminLayout
  title="EW Admin"
  navItems={[{ key: '/dashboard', label: 'Dashboard' }]}
  selectedKey="/dashboard"
  onNavigate={key => setActive(key)}
  breadcrumb={[{ title: 'Dashboard' }]}
  user={auth.user()}
  tabs={tabs()}
  activeTabKey={activeKey()}
  onTabChange={setActiveKey}
  onTabClose={closeTab}
>
  <DashboardPage />
</AdminLayout>`

const CRUD_CODE = `import { CrudTable, AuthButton } from 'ew-solid-ui-admin'

<CrudTable
  title="Users"
  rowKey={row => row.id}
  columns={[
    { key: 'name', title: 'Name' },
    { key: 'email', title: 'Email' },
    { key: 'role', title: 'Role' },
  ]}
  data={users()}
  onCreate={() => navigate('/users/new')}
  onEdit={row => navigate(\`/users/\${row.id}/edit\`)}
  onDelete={async row => removeUser(row.id)}
  toolbar={
    <AuthButton permissions="user:delete" variant="danger">
      Batch delete
    </AuthButton>
  }
/>`

const SCHEMA_CODE = `import { SchemaFormPage } from 'ew-solid-ui-admin'

<SchemaFormPage
  title="Site settings"
  schema={{
    type: 'object',
    required: ['siteName'],
    properties: {
      siteName: { type: 'string', title: 'Site name' },
      theme: { type: 'string', title: 'Theme', enum: ['light', 'dark'] },
      notifications: { type: 'boolean', title: 'Notifications', default: true },
    },
  }}
  uiSchema={{ notifications: { 'ui:widget': 'switch' } }}
  onSubmit={data => save(data)}
/>`

const CHART_CODE = `import { AnalyticsPage } from 'ew-solid-ui-admin'

<AnalyticsPage
  title="Analytics"
  charts={[
    {
      key: 'visits',
      title: 'Visits',
      type: 'area',
      span: 2,
      categories: ['Mon', 'Tue', 'Wed'],
      series: [{ name: 'Visits', data: [820, 932, 901] }],
    },
    {
      key: 'sources',
      title: 'Sources',
      type: 'donut',
      categories: ['Direct', 'Ads'],
      series: [{ name: 'Orders', data: [58, 27] }],
    },
  ]}
/>`

const EDITOR_CODE = `import { CodeEditorPage } from 'ew-solid-ui-admin'

<CodeEditorPage
  title="Code workspace"
  height={560}
  code={{ framework: 'solid-ts', js: sampleCode }}
/>`

const AUTH_CODE = `const auth = createAuth({ onSignIn: values => api.login(values) })

auth.user()             // 当前用户，未登录为 null
auth.isAuthenticated()  // 是否已登录
await auth.signIn({ username, password })
auth.signOut()
auth.hasRole('admin')
auth.hasPermission(['user:edit', 'user:delete'])

// 按钮级权限：无权限时不渲染
<AuthButton roles="admin">Danger zone</AuthButton>`

const I18N_CODE = `import { LocaleProvider, enUS, zhCN } from 'ew-solid-ui'

// 内置文案（登录页、CRUD 操作、异常页、代码编辑器提示等）随语言包切换
<LocaleProvider locale={lang === 'en' ? enUS : zhCN}>
  <AdminRouter routes={routes} auth={auth} />
</LocaleProvider>

// 业务标题由调用方提供，可配合自己的 i18n 方案
const routes = () => [
  { path: '/users', meta: { title: t('用户管理', 'Users') }, component: UsersPage },
]`

type Desc = { zh: string; en: string }

const ROUTER_PROPS: Array<{ name: string; type: string; default?: string; desc: Desc }> = [
  { name: 'routes', type: 'AdminRoute[]', desc: { zh: '路由表，自动生成菜单、面包屑与页签', en: 'Route table; menus, breadcrumbs and tabs are generated' } },
  { name: 'auth', type: 'Auth', desc: { zh: 'createAuth 创建的鉴权实例', en: 'Auth instance from createAuth' } },
  { name: 'loginPath', type: 'string', default: "'/login'", desc: { zh: '登录页路径', en: 'Login route path' } },
  { name: 'homePath', type: 'string', desc: { zh: '登录后首页，默认第一个可见菜单', en: 'Home after sign-in; defaults to the first visible menu' } },
  { name: 'login', type: 'boolean', default: 'true', desc: { zh: '关闭内置登录页与登录拦截', en: 'Disable the built-in login page and guard' } },
  { name: 'loginExtra', type: 'JSX.Element', desc: { zh: '登录页下方的补充内容', en: 'Extra content under the login form' } },
  { name: 'layout', type: 'Omit<AdminLayoutProps, ...>', desc: { zh: '透传给 AdminLayout 的属性', en: 'Props forwarded to AdminLayout' } },
]

const META_PROPS: Array<{ name: string; type: string; desc: Desc }> = [
  { name: 'title', type: 'string', desc: { zh: '菜单、面包屑与页签文案', en: 'Menu, breadcrumb and tab label' } },
  { name: 'icon', type: 'JSX.Element', desc: { zh: '菜单图标', en: 'Menu icon' } },
  { name: 'hidden', type: 'boolean', desc: { zh: '不在菜单中展示', en: 'Hide from the menu' } },
  { name: 'roles', type: 'string[]', desc: { zh: '需要任意一个角色，不满足时渲染 403', en: 'Requires any of the roles; otherwise renders 403' } },
  { name: 'permissions', type: 'string[]', desc: { zh: '需要任意一个权限，不满足时渲染 403', en: 'Requires any of the permissions; otherwise renders 403' } },
]

const LAYOUT_PROPS: Array<{ name: string; type: string; desc: Desc }> = [
  { name: 'navItems', type: 'MenuItem[]', desc: { zh: '侧栏导航项', en: 'Sidebar navigation items' } },
  { name: 'selectedKey / defaultSelectedKey', type: 'string', desc: { zh: '受控 / 非受控选中项', en: 'Controlled / uncontrolled selected key' } },
  { name: 'onNavigate', type: '(key: string) => void', desc: { zh: '导航点击回调', en: 'Navigation callback' } },
  { name: 'breadcrumb', type: 'BreadcrumbItem[]', desc: { zh: '顶栏面包屑', en: 'Header breadcrumb' } },
  { name: 'user / userMenuItems / onUserAction', type: 'AdminUser | DropdownItem[] | Function', desc: { zh: '右上角用户下拉', en: 'Header user dropdown' } },
  { name: 'themes / themeId / onThemeChange', type: 'AdminThemeOption[] | string | Function', desc: { zh: '主题切换，默认使用内置预设主题', en: 'Theme switcher; defaults to preset themes' } },
  { name: 'tabs / activeTabKey / onTabChange / onTabClose', type: 'AdminTab[] | string | Function', desc: { zh: '多页签展示与回调', en: 'Multi-tab display and callbacks' } },
  { name: 'siderWidth / siderTheme / collapsed / onCollapse', type: 'number | "light" | "dark" | boolean | Function', desc: { zh: '侧栏宽度、主题与折叠', en: 'Sider width, theme and collapse' } },
  { name: 'headerExtra / footer / logo / title', type: 'JSX.Element | string', desc: { zh: '顶栏操作、页脚与品牌区', en: 'Header extra, footer and brand' } },
]

const CRUD_PROPS: Array<{ name: string; type: string; desc: Desc }> = [
  { name: 'columns / data / rowKey', type: 'TableColumn<T>[] | T[] | Function', desc: { zh: '同 ProTable，表格主体复用 DataTable', en: 'Same as ProTable; the table body reuses DataTable' } },
  { name: 'onCreate / createText', type: 'Function | string', desc: { zh: '工具栏新建按钮', en: 'Create button in the toolbar' } },
  { name: 'onEdit / onDelete', type: '(row: T) => void', desc: { zh: '行内编辑与删除回调，删除默认二次确认', en: 'Row edit and delete callbacks; delete asks for confirmation' } },
  { name: 'deleteConfirm', type: '(row: T) => string | false', desc: { zh: '自定义确认文案，返回 false 跳过确认', en: 'Custom confirm text; return false to skip confirmation' } },
  { name: 'rowActions / toolbar', type: 'JSX.Element | Function', desc: { zh: '行内额外操作与工具栏内容', en: 'Extra row actions and toolbar content' } },
  { name: 'query / pagination / selectable', type: 'ProTableProps', desc: { zh: '查询区、分页与多选，全部透传 ProTable', en: 'Query area, pagination and selection, forwarded to ProTable' } },
]

const PAGE_PROPS: Array<{ name: string; type: string; desc: Desc }> = [
  { name: 'DashboardPage', type: 'stats / title / subtitle / children', desc: { zh: '指标卡 + 快捷入口 + 自定义内容', en: 'Stat cards, quick actions and custom content' } },
  { name: 'FormPage', type: 'ProFormProps', desc: { zh: '标题 + ProForm，支持返回与自定义页脚', en: 'Header + ProForm with back and footer slots' } },
  { name: 'DetailPage', type: 'items / title / onBack / extra', desc: { zh: '描述列表详情页，复用 ProDescriptions', en: 'Descriptions-based detail page reusing ProDescriptions' } },
  { name: 'ExceptionPage', type: 'status / onBack / onHome', desc: { zh: '403 / 404 / 500 异常页，复用 Result', en: '403 / 404 / 500 pages built on Result' } },
  { name: 'AnalyticsPage', type: 'charts / columns', desc: { zh: '图表卡片栅格，图表来自 ew-solid-charts', en: 'Chart card grid, charts from ew-solid-charts' } },
  { name: 'SchemaFormPage', type: 'schema / uiSchema / uiOrder', desc: { zh: 'JSON Schema 驱动表单页，复用 JsonSchemaForm', en: 'JSON-Schema-driven form page reusing JsonSchemaForm' } },
  { name: 'CodeEditorPage', type: 'code / editorUrl / height', desc: { zh: '内嵌在线编辑器并注入代码', en: 'Embedded online editor with code injection' } },
  { name: 'AuthButton', type: 'roles / permissions', desc: { zh: '按角色或权限显隐的 Button', en: 'Button gated by roles or permissions' } },
  { name: 'AdminFooter', type: 'links / copyright / extra', desc: { zh: '页脚友情链接 + 版权，可直接传给 AdminLayout 的 footer', en: 'Footer links and copyright, passed straight to the AdminLayout footer slot' } },
]

export function AdminGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const pick = (desc: Desc) => desc[props.lang]

  return (
    <div class="doc-page">
      <h1>ew-solid-ui-admin</h1>
      <p class="doc-lead">
        {t(
          '一站式后台管理方案：布局、登录与权限、路由联动、CRUD、图表、JSON Schema 表单、代码工作台与异常页开箱即用，样式全部复用 --ew-* 令牌。',
          'A one-stop admin solution: layout, auth, route integration, CRUD, charts, JSON Schema forms, a code workspace and exception pages, all styled with --ew-* tokens.',
        )}
      </p>

      <div class="doc-note">
        {t(
          '后台方案不发 npm：它是一套会随业务持续修改的页面骨架，装成包反而不方便改。示例代码在 packages/admin/src，CLI 生成项目时会把它放进 src/admin，import 走 @/admin；手动接入已有项目时才需要复制并保持 ew-solid-ui-admin 包名。它依赖 ew-solid-ui / ew-solid-pro / ew-solid-bits / ew-solid-charts；@solidjs/router 为可选依赖，仅 AdminRouter 需要。',
          'The admin package is not published: it is a page skeleton you keep editing, so a template beats an installed package. The source lives in packages/admin/src; the CLI copies it into src/admin with @/admin imports, and only manual integration needs the ew-solid-ui-admin package name. It depends on ew-solid-ui / ew-solid-pro / ew-solid-bits / ew-solid-charts; @solidjs/router is optional and only needed by AdminRouter.',
        )}
      </div>

      <h2>01 {t('安装与样式', 'Install and styles')}</h2>
      <CodeBlock language="bash" code={INSTALL_CODE} />
      <p class="doc-lead">
        {t(
          'CLI 生成的项目已经写好样式引入与 Provider；手动接入时下面这些依赖与样式都要补齐。',
          'The generated project already imports the styles and mounts the providers; manual integration needs the dependencies and style sheets below.',
        )}
      </p>
      <CodeBlock language="bash" code={INSTALL_NOTE} />
      <p class="doc-lead">
        <a href={`#/${props.lang}/cli`}>
          {t('CLI 脚手架：完整参数与生成结构', 'CLI scaffold: options and generated structure')}
        </a>
      </p>
      <p class="doc-lead">
        {t(
          '五份样式都要引入；再把 LocaleProvider 与 AdminProvider 包在应用根节点，toast / confirmDialog 才有宿主。',
          'Import all five style sheets, then wrap the app root with LocaleProvider and AdminProvider so toast and confirmDialog have hosts.',
        )}
      </p>
      <CodeBlock language="tsx" code={SETUP_CODE} />

      <h2>02 {t('路由与快速开始', 'Router quick start')}</h2>
      <p class="doc-lead">
        {t(
          'AdminRouter 内置登录页、登录拦截、路由级权限校验，并根据路由表自动生成菜单、面包屑与多页签。',
          'AdminRouter ships a login page, auth guard and route-level permission checks, and derives menus, breadcrumbs and tabs from the route table.',
        )}
      </p>
      <CodeBlock language="tsx" code={ROUTER_CODE} />

      <h2>03 {t('不绑定路由的布局', 'Router-free layout')}</h2>
      <p class="doc-lead">
        {t(
          'AdminLayout 本身不依赖路由：导航、高亮、面包屑与页签全部由 props 控制，适合接入自研路由或已有后台。',
          'AdminLayout does not depend on a router: navigation, highlight, breadcrumbs and tabs are all prop-driven, so it fits custom routers or existing consoles.',
        )}
      </p>
      <CodeBlock language="tsx" code={LAYOUT_CODE} />

      <h2>04 {t('CRUD 与页面组件', 'CRUD and page components')}</h2>
      <p class="doc-lead">
        {t(
          'CrudTable 在 ProTable 上补新建、编辑、删除与二次确认；AuthButton 负责按钮级权限。',
          'CrudTable adds create, edit, delete and confirmation to ProTable, while AuthButton handles button-level permissions.',
        )}
      </p>
      <CodeBlock language="tsx" code={CRUD_CODE} />

      <h2>05 {t('图表、Schema 与代码工作台', 'Charts, schema and code workspace')}</h2>
      <p class="doc-lead">
        {t(
          'AnalyticsPage 负责图表卡片栅格，SchemaFormPage 复用 JsonSchemaForm，CodeEditorPage 通过 ready 握手把代码注入内嵌编辑器。',
          'AnalyticsPage lays out chart cards, SchemaFormPage reuses JsonSchemaForm, and CodeEditorPage injects code into an embedded editor after a ready handshake.',
        )}
      </p>
      <CodeBlock language="tsx" code={CHART_CODE} />
      <CodeBlock language="tsx" code={SCHEMA_CODE} />
      <CodeBlock language="tsx" code={EDITOR_CODE} />

      <h2>06 {t('登录与权限', 'Auth')}</h2>
      <CodeBlock language="tsx" code={AUTH_CODE} />

      <h2>07 {t('国际化', 'i18n')}</h2>
      <p class="doc-lead">
        {t(
          '内置文案（登录页、CRUD 操作、权限校验、异常页、编辑器提示）走 useLocale，切换 LocaleProvider 的 locale 即完成中英文切换；业务标题仍由路由表的 meta.title 提供。',
          'Built-in copy (login, CRUD actions, guards, exception pages, editor hint) goes through useLocale, so switching the LocaleProvider locale localizes them; business titles still come from meta.title.',
        )}
      </p>
      <CodeBlock language="tsx" code={I18N_CODE} />

      <h2>08 API</h2>

      <h3>AdminRouter</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('属性', 'Prop')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('默认', 'Default')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {ROUTER_PROPS.map(prop => (
              <tr>
                <td><code>{prop.name}</code></td>
                <td><code class="doc-type">{prop.type}</code></td>
                <td>{prop.default ?? '—'}</td>
                <td>{pick(prop.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>AdminRouteMeta</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('字段', 'Field')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {META_PROPS.map(prop => (
              <tr>
                <td><code>{prop.name}</code></td>
                <td><code class="doc-type">{prop.type}</code></td>
                <td>{pick(prop.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>AdminLayout</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('属性', 'Prop')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {LAYOUT_PROPS.map(prop => (
              <tr>
                <td><code>{prop.name}</code></td>
                <td><code class="doc-type">{prop.type}</code></td>
                <td>{pick(prop.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>CrudTable</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('属性', 'Prop')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {CRUD_PROPS.map(prop => (
              <tr>
                <td><code>{prop.name}</code></td>
                <td><code class="doc-type">{prop.type}</code></td>
                <td>{pick(prop.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>{t('页面级组件', 'Page components')}</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('组件', 'Component')}</th>
              <th>{t('主要属性', 'Key props')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {PAGE_PROPS.map(prop => (
              <tr>
                <td><code>{prop.name}</code></td>
                <td><code class="doc-type">{prop.type}</code></td>
                <td>{pick(prop.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>createAuth</h3>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('字段 / 方法', 'Field / method')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>storageKey / storage</code></td>
              <td><code class="doc-type">string | AuthStorage | false</code></td>
              <td>{t('持久化配置，传 false 关闭持久化', 'Persistence config; pass false to disable')}</td>
            </tr>
            <tr>
              <td><code>onSignIn / onSignOut</code></td>
              <td><code class="doc-type">Function</code></td>
              <td>{t('自定义登录校验与退出回调，可返回 Promise', 'Custom sign-in check and sign-out hook; may return a Promise')}</td>
            </tr>
            <tr>
              <td><code>user / isAuthenticated</code></td>
              <td><code class="doc-type">Accessor</code></td>
              <td>{t('当前用户与登录态', 'Current user and auth state')}</td>
            </tr>
            <tr>
              <td><code>signIn / signOut / setUser</code></td>
              <td><code class="doc-type">Function</code></td>
              <td>{t('登录、退出与直接写入用户', 'Sign in, sign out and set the user directly')}</td>
            </tr>
            <tr>
              <td><code>hasRole / hasPermission</code></td>
              <td><code class="doc-type">{'(value?: string | string[]) => boolean'}</code></td>
              <td>{t('拥有任意一个角色 / 权限即通过', 'Passes when any role or permission matches')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="doc-note">
        {t(
          '自定义登录页时，可直接使用 LoginPage，或只借用 createAuth；所有页面组件都可单独引入，不强制使用 AdminRouter。',
          'For a custom login page use LoginPage directly or borrow createAuth alone; every page component can be used standalone without AdminRouter.',
        )}
      </div>
    </div>
  )
}
