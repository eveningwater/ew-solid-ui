/// <reference types="vite/client" />

import { Show, createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { useNavigate, useParams } from '@solidjs/router'
import { Button, CodeBlock, Icon, LocaleProvider, StatusBadge, enUS, zhCN } from 'ew-solid-ui'
import {
  BorderBeam,
  CountUp,
  GradientText,
  Marquee,
  ShinyText,
  SpotlightCard,
  Typewriter,
} from 'ew-solid-bits'
import { ProCard, type JsonSchema, type JsonSchemaUiSchema } from 'ew-solid-pro'
import {
  AdminFooter,
  AdminProvider,
  AnalyticsPage,
  AuthButton,
  CodeEditorPage,
  CrudTable,
  DashboardPage,
  DetailPage,
  ExceptionPage,
  FormPage,
  PageContainer,
  SchemaFormPage,
  createAuth,
} from 'ew-solid-ui-admin'
import { AdminRouter, type AdminRoute } from 'ew-solid-ui-admin/router'

import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-ui-admin/styles.css'

type Lang = 'zh' | 'en'

interface User {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}

/** 示例语言：切换后布局与路由整体重建，页签会回到首页 */
const [lang, setLang] = createSignal<Lang>('zh')
const t = (zh: string, en: string) => (lang() === 'zh' ? zh : en)
const toggleLang = () => setLang(value => (value === 'zh' ? 'en' : 'zh'))

const roleLabels = () => ({
  admin: t('管理员', 'Admin'),
  operator: t('运营', 'Operator'),
  guest: t('访客', 'Guest'),
})

const roleLabel = (role: string) =>
  (roleLabels() as Record<string, string>)[role] ?? role

const [users, setUsers] = createSignal<User[]>([
  { id: '1', name: '林一', email: 'linyi@example.com', role: 'admin', createdAt: '2026-01-12' },
  { id: '2', name: '陈二', email: 'chener@example.com', role: 'operator', createdAt: '2026-02-03' },
  { id: '3', name: '张三', email: 'zhangsan@example.com', role: 'guest', createdAt: '2026-03-18' },
])

/** 演示登录：admin / 123456 */
const auth = createAuth({
  storageKey: 'ew-admin-demo-auth',
  onSignIn: values =>
    values.username === 'admin' && values.password === '123456'
      ? { name: 'Admin', roles: ['admin', 'super-admin'], permissions: ['user:delete'] }
      : null,
})

function Dashboard() {
  const navigate = useNavigate()
  return (
    <DashboardPage
      title={t('仪表盘', 'Dashboard')}
      subtitle={t(
        '演示账号已登录，可体验布局、权限、CRUD 与路由联动',
        'Signed in with the demo account; explore layout, permissions, CRUD and routing',
      )}
      extra={
        <Button variant="primary" onClick={() => navigate('/users/new')}>
          <Icon name="plus" size="xs" />
          {t('新建用户', 'New user')}
        </Button>
      }
      stats={[
        {
          key: 'users',
          title: t('用户总数', 'Total users'),
          value: users().length,
          icon: <Icon name="user" size="sm" />,
        },
        {
          key: 'visits',
          title: t('今日访问', 'Visits today'),
          value: 1280,
          icon: <Icon name="chart" size="sm" />,
        },
        {
          key: 'orders',
          title: t('待处理订单', 'Pending orders'),
          value: 36,
          icon: <Icon name="list" size="sm" />,
        },
        {
          key: 'alerts',
          title: t('系统告警', 'Alerts'),
          value: 2,
          icon: <Icon name="bell" size="sm" />,
        },
      ]}
    >
      <ProCard title={t('快速开始', 'Quick start')} padding="sm">
        <div class="demo-row">
          <Button onClick={() => navigate('/users')}>{t('打开用户列表', 'Open users')}</Button>
          <Button onClick={() => navigate('/users/1')}>{t('查看用户详情', 'User detail')}</Button>
          <Button onClick={() => navigate('/analytics')}>{t('数据分析', 'Analytics')}</Button>
          <Button onClick={() => navigate('/code')}>{t('代码工作台', 'Code workspace')}</Button>
          <Button variant="ghost" onClick={() => navigate('/forbidden')}>
            {t('无权限页面示例', 'Forbidden page')}
          </Button>
          <StatusBadge
            label={t('主题、页签、用户下拉均可交互', 'Theme, tabs and user menu are interactive')}
            tone="success"
          />
        </div>
        <div class="demo-row">
          <AuthButton auth={auth} permissions="user:delete" variant="danger" size="sm">
            {t('权限按钮（user:delete）', 'Permission button (user:delete)')}
          </AuthButton>
          <AuthButton auth={auth} permissions="user:export" variant="danger" size="sm">
            {t('无权限时不渲染', 'Hidden without permission')}
          </AuthButton>
        </div>
      </ProCard>
    </DashboardPage>
  )
}

function UsersPage() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = createSignal('')

  const filtered = () =>
    users().filter(user => {
      const text = keyword().trim().toLowerCase()
      if (!text) return true
      return user.name.toLowerCase().includes(text) || user.email.toLowerCase().includes(text)
    })

  return (
    <CrudTable
      title={t('用户管理', 'Users')}
      columns={[
        { key: 'name', title: t('姓名', 'Name'), field: 'name' },
        { key: 'email', title: t('邮箱', 'Email'), field: 'email' },
        { key: 'role', title: t('角色', 'Role'), render: row => roleLabel(String(row.role)) },
        { key: 'createdAt', title: t('创建时间', 'Created at'), field: 'createdAt' },
      ]}
      data={filtered()}
      rowKey={row => row.id}
      query={[
        {
          name: 'keyword',
          label: t('关键字', 'Keyword'),
          placeholder: t('姓名 / 邮箱', 'Name / email'),
        },
      ]}
      onSearch={values => setKeyword(values.keyword ?? '')}
      onReset={() => setKeyword('')}
      onCreate={() => navigate('/users/new')}
      onEdit={row => navigate(`/users/${row.id}/edit`)}
      onDelete={row => {
        setUsers(prev => prev.filter(user => user.id !== row.id))
      }}
      rowActions={row => (
        <Button variant="link" size="sm" onClick={() => navigate(`/users/${row.id}`)}>
          {t('详情', 'Detail')}
        </Button>
      )}
    />
  )
}

function UserFormPage() {
  const params = useParams()
  const navigate = useNavigate()
  const editing = () => users().find(user => user.id === params.id)

  return (
    <FormPage
      title={editing() ? t('编辑用户', 'Edit user') : t('新建用户', 'New user')}
      subtitle={
        editing()
          ? t(`用户 ID：${params.id}`, `User ID: ${params.id}`)
          : t('填写后保存到本地演示数据', 'Saved into the local demo data')
      }
      onBack={() => navigate('/users')}
      initialValues={{
        name: editing()?.name ?? '',
        email: editing()?.email ?? '',
        role: editing()?.role ?? 'operator',
      }}
      fields={[
        {
          name: 'name',
          label: t('姓名', 'Name'),
          required: true,
          rules: [{ required: true, message: t('请输入姓名', 'Name is required') }],
        },
        {
          name: 'email',
          label: t('邮箱', 'Email'),
          control: 'email',
          required: true,
          rules: [{ required: true, message: t('请输入邮箱', 'Email is required') }],
        },
        {
          name: 'role',
          label: t('角色', 'Role'),
          control: 'select',
          options: Object.entries(roleLabels()).map(([value, label]) => ({ label, value })),
        },
      ]}
      onReset={() => navigate('/users')}
      onSubmit={values => {
        const name = String(values.name ?? '')
        const email = String(values.email ?? '')
        const role = String(values.role ?? 'operator')
        if (editing()) {
          setUsers(prev =>
            prev.map(user => (user.id === params.id ? { ...user, name, email, role } : user)),
          )
        } else {
          setUsers(prev => [
            ...prev,
            {
              id: String(Date.now()),
              name,
              email,
              role,
              createdAt: new Date().toISOString().slice(0, 10),
            },
          ])
        }
        navigate('/users')
      }}
    />
  )
}

function UserDetailPage() {
  const params = useParams()
  const navigate = useNavigate()
  const user = () => users().find(item => item.id === params.id)

  return (
    <DetailPage
      title={user()?.name ?? t('用户详情', 'User detail')}
      subtitle={t(`用户 ID：${params.id}`, `User ID: ${params.id}`)}
      onBack={() => navigate('/users')}
      data={user()}
      items={[
        { key: 'name', label: t('姓名', 'Name') },
        { key: 'email', label: t('邮箱', 'Email') },
        { key: 'role', label: t('角色', 'Role'), render: value => roleLabel(String(value)) },
        { key: 'createdAt', label: t('创建时间', 'Created at') },
      ]}
      footer={
        <Button variant="primary" onClick={() => navigate(`/users/${params.id}/edit`)}>
          <Icon name="edit" size="sm" />
          {t('编辑用户', 'Edit user')}
        </Button>
      }
    />
  )
}

function ForbiddenDemo() {
  const navigate = useNavigate()
  return (
    <ExceptionPage
      status={403}
      subTitle={t(
        "该路由声明了 roles: ['super-admin']，当前账号不满足时即停留在此页面。",
        "This route requires roles: ['super-admin']; accounts without it stay on this page.",
      )}
      onBack={() => navigate(-1)}
      onHome={() => navigate('/dashboard')}
    />
  )
}

function AnalyticsDemo() {
  return (
    <AnalyticsPage
      title={t('数据分析', 'Analytics')}
      subtitle={t(
        '图表来自 ew-solid-charts，卡片与栅格复用 ew-solid-pro',
        'Charts come from ew-solid-charts; cards and the grid reuse ew-solid-pro',
      )}
      charts={[
        {
          key: 'visits',
          title: t('访问趋势', 'Visits'),
          subtitle: t('最近 7 天', 'Last 7 days'),
          type: 'area',
          span: 2,
          categories:
            lang() === 'zh'
              ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
              : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          series: [
            { name: t('访问量', 'Visits'), data: [820, 932, 901, 1290, 1330, 1120, 980] },
            { name: t('注册量', 'Sign-ups'), data: [120, 180, 150, 260, 310, 240, 210] },
          ],
        },
        {
          key: 'orders',
          title: t('订单来源', 'Order sources'),
          type: 'donut',
          categories:
            lang() === 'zh' ? ['直营', '分销', '活动'] : ['Direct', 'Partners', 'Campaigns'],
          series: [{ name: t('订单', 'Orders'), data: [58, 27, 15] }],
        },
        {
          key: 'funnel',
          title: t('转化对比', 'Conversion'),
          type: 'bar',
          categories:
            lang() === 'zh' ? ['访问', '注册', '试用', '付费'] : ['Visit', 'Sign-up', 'Trial', 'Paid'],
          series: [{ name: t('人数', 'Users'), data: [4200, 1320, 620, 180] }],
        },
      ]}
    />
  )
}

function CodeDemo() {
  return (
    <CodeEditorPage
      title={t('代码工作台', 'Code workspace')}
      subtitle={t(
        '内嵌 ew-code-editor，示例代码为 Solid + TypeScript，可直接运行与修改',
        'Embedded ew-code-editor with runnable Solid + TypeScript sample code',
      )}
      height={560}
      code={{
        framework: 'solid-ts',
        js: `import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'

const App = () => {
  const [count, setCount] = createSignal(0)

  return (
    <div style={{ fontFamily: 'system-ui', padding: '24px' }}>
      <h2>${t('EW Admin 代码工作台', 'EW Admin code workspace')}</h2>
      <p>${t('编辑左侧代码并点击运行，预览会实时更新。', 'Edit the code and hit run; the preview updates live.')}</p>
      <button onClick={() => setCount(count() + 1)}>${t('点击次数', 'Clicks')}：{count()}</button>
    </div>
  )
}

render(() => <App />, document.getElementById('root'))`,
      }}
    />
  )
}

function SchemaDemo() {
  const schema = (): JsonSchema => ({
    type: 'object',
    required: ['siteName', 'contactEmail'],
    properties: {
      siteName: { type: 'string', title: t('站点名称', 'Site name'), minLength: 2, maxLength: 30 },
      description: { type: 'string', title: t('站点描述', 'Description'), format: 'textarea' },
      contactEmail: { type: 'string', title: t('联系邮箱', 'Contact email'), format: 'email' },
      theme: {
        type: 'string',
        title: t('主题模式', 'Theme'),
        enum: ['light', 'dark', 'system'],
        enumNames:
          lang() === 'zh' ? ['浅色', '深色', '跟随系统'] : ['Light', 'Dark', 'System'],
        default: 'system',
      },
      notifications: { type: 'boolean', title: t('开启站内通知', 'Notifications'), default: true },
      tags: { type: 'array', title: t('关键词', 'Tags'), items: { type: 'string' }, minItems: 1 },
      port: {
        type: 'integer',
        title: t('服务端口', 'Port'),
        minimum: 1024,
        maximum: 65535,
        default: 8080,
      },
    },
  })

  const uiSchema = (): JsonSchemaUiSchema => ({
    description: {
      'ui:widget': 'textarea',
      'ui:placeholder': t('一句话介绍这个后台', 'One-line intro for this console'),
    },
    theme: { 'ui:widget': 'select' },
    notifications: { 'ui:widget': 'switch' },
    tags: { 'ui:options': { addable: true, removable: true, orderable: true } },
  })

  const [values, setValues] = createSignal<Record<string, unknown>>({
    siteName: 'EW Admin',
    description: 'Solid.js admin solution',
    contactEmail: 'admin@example.com',
    theme: 'system',
    notifications: true,
    tags: ['solid', 'admin'],
    port: 8080,
  })

  return (
    <SchemaFormPage
      title={t('Schema 表单', 'Schema form')}
      subtitle={t(
        'JSON Schema + uiSchema 驱动字段、校验与数组排序，配置一次即可复用',
        'JSON Schema + uiSchema drive fields, validation and array ordering from one config',
      )}
      schema={schema()}
      uiSchema={uiSchema()}
      defaultFormData={values()}
      liveValidate
      onChange={data => setValues(data)}
      onSubmit={data => setValues(data)}
    >
      <ProCard
        title={t('当前表单数据', 'Current form data')}
        subtitle={t('onChange 实时回写，可直接提交给后端', 'onChange writes back live; submit it as-is')}
      >
        <CodeBlock language="json" code={JSON.stringify(values(), null, 2)} />
      </ProCard>
    </SchemaFormPage>
  )
}

function EffectsDemo() {
  return (
    <PageContainer
      title={t('视觉特效', 'Effects')}
      subtitle={t(
        'ew-solid-bits 提供的动效组件，可用于登录页、看板与大屏',
        'Motion components from ew-solid-bits for login pages, dashboards and big screens',
      )}
    >
      <div class="ew-admin-effects__grid">
        <SpotlightCard class="ew-admin-effects__card">
          <span class="ew-admin-effects__label">{t('本月营收', 'Revenue this month')}</span>
          <strong class="ew-admin-effects__value">
            <CountUp value={128560} prefix="¥" />
          </strong>
        </SpotlightCard>
        <BorderBeam class="ew-admin-effects__card" color="var(--ew-ok)">
          <span class="ew-admin-effects__label">{t('实时在线', 'Online now')}</span>
          <strong class="ew-admin-effects__value">
            <CountUp value={2431} suffix={t(' 人', ' users')} />
          </strong>
        </BorderBeam>
        <SpotlightCard class="ew-admin-effects__card">
          <span class="ew-admin-effects__label">{t('渐变文字', 'Gradient text')}</span>
          <strong class="ew-admin-effects__value">
            <GradientText>Solid Admin</GradientText>
          </strong>
        </SpotlightCard>
        <BorderBeam class="ew-admin-effects__card">
          <span class="ew-admin-effects__label">{t('扫光文字', 'Shiny text')}</span>
          <strong class="ew-admin-effects__value">
            <ShinyText>{t('颜色跟随主题令牌', 'Colors follow theme tokens')}</ShinyText>
          </strong>
        </BorderBeam>
      </div>

      <div class="ew-admin-effects__row">
        <Typewriter
          words={
            lang() === 'zh'
              ? ['可视化看板', '权限与路由', 'Schema 表单', '代码工作台']
              : ['Dashboards', 'Auth and routing', 'Schema forms', 'Code workspace']
          }
        />
      </div>

      <Marquee
        class="ew-admin-effects__marquee"
        content={() => (
          <div class="demo-row">
            <span class="ew-admin-effects__marquee-item">SpotlightCard</span>
            <span class="ew-admin-effects__marquee-item">BorderBeam</span>
            <span class="ew-admin-effects__marquee-item">CountUp</span>
            <span class="ew-admin-effects__marquee-item">Typewriter</span>
            <span class="ew-admin-effects__marquee-item">Marquee</span>
          </div>
        )}
      />
    </PageContainer>
  )
}

render(
  () => (
    <Show when={lang()} keyed>
      {current => {
        // 语言切换后整体重建，路由里的图标 JSX 仍创建在渲染根内，避免 owner 警告
        const routes: AdminRoute[] = [
          {
            path: '/dashboard',
            meta: { title: t('仪表盘', 'Dashboard'), icon: <Icon name="grid" size="sm" /> },
            component: Dashboard,
          },
          {
            path: '/analytics',
            meta: { title: t('数据分析', 'Analytics'), icon: <Icon name="chart" size="sm" /> },
            component: AnalyticsDemo,
          },
          {
            path: '/code',
            meta: { title: t('代码工作台', 'Code workspace'), icon: <Icon name="code" size="sm" /> },
            component: CodeDemo,
          },
          {
            path: '/schema',
            meta: { title: t('Schema 表单', 'Schema form'), icon: <Icon name="file" size="sm" /> },
            component: SchemaDemo,
          },
          {
            path: '/effects',
            meta: { title: t('视觉特效', 'Effects'), icon: <Icon name="spark" size="sm" /> },
            component: EffectsDemo,
          },
          {
            path: '/users',
            meta: { title: t('用户管理', 'Users'), icon: <Icon name="user" size="sm" /> },
            component: UsersPage,
          },
          {
            path: '/users/new',
            meta: { title: t('新建用户', 'New user'), hidden: true },
            component: UserFormPage,
          },
          {
            path: '/users/:id/edit',
            meta: { title: t('编辑用户', 'Edit user'), hidden: true },
            component: UserFormPage,
          },
          {
            path: '/users/:id',
            meta: { title: t('用户详情', 'User detail'), hidden: true },
            component: UserDetailPage,
          },
          {
            path: '/forbidden',
            meta: { title: t('权限示例', 'Forbidden'), icon: <Icon name="shield" size="sm" /> },
            component: ForbiddenDemo,
          },
        ]

        return (
          <LocaleProvider locale={current === 'zh' ? zhCN : enUS}>
            <AdminProvider>
              <AdminRouter
                routes={routes}
                auth={auth}
                base={import.meta.env.BASE_URL}
                homePath="/dashboard"
                loginExtra={
                  <span>{t('演示账号：admin / 123456', 'Demo account: admin / 123456')}</span>
                }
                layout={{
                  title: 'EW Admin',
                  logo: <Icon name="layers" size="md" />,
                  footer: (
                    <AdminFooter
                      copyright={t(
                        'ew-solid-ui-admin · 本地示例',
                        'ew-solid-ui-admin · local demo',
                      )}
                    />
                  ),
                  siderWidth: 224,
                  headerExtra: (
                    <Button size="sm" variant="ghost" onClick={toggleLang}>
                      {lang() === 'zh' ? 'EN' : '中文'}
                    </Button>
                  ),
                  onUserAction: key => {
                    if (key === 'profile') {
                      window.alert(
                        t('个人中心示例：可跳转到自己的页面', 'Profile demo: navigate to your page'),
                      )
                    }
                  },
                }}
              />
            </AdminProvider>
          </LocaleProvider>
        )
      }}
    </Show>
  ),
  document.getElementById('root')!,
)
