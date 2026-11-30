import { CodeBlock } from 'ew-solid-ui'
import type { Lang } from '../types'

const CREATE_CODE = `# 生成项目，目录名即项目名
pnpm create ew-solid-ui my-admin

# 等价的 npm 写法
npm create ew-solid-ui@latest my-admin

cd my-admin
pnpm install
pnpm dev`

const PROMPT_CODE = `$ pnpm create ew-solid-ui my-admin
需要图表页（echarts + ew-solid-charts）？ (Y/n) n

已创建 my-admin

  cd my-admin
  pnpm install
  pnpm dev

演示账号：admin / 123456`

const STRUCTURE_CODE = `my-admin
├── src
│   ├── admin/          # 后台方案源码：布局、登录、CRUD、图表、Schema 表单
│   ├── pages/          # 业务页面：Dashboard / Users / UserForm / Settings
│   ├── store/users.ts  # 演示数据，接后端时换成请求
│   ├── main.tsx        # Provider、鉴权、路由表与布局配置
│   └── styles.css
├── index.html
├── package.json
├── tsconfig.json       # @/* 指向 src
└── vite.config.ts`

const BACKEND_CODE = `// src/main.tsx：把演示登录换成真实接口
const auth = createAuth({
  storageKey: 'ew-admin-auth',
  onSignIn: async values => (await api.login(values)) ?? null,
})

// src/store/users.ts：本地 mock 换成请求
const [users, setUsers] = createSignal<User[]>([])`

const ROUTE_CODE = `// src/main.tsx：加一个页面
const routes: AdminRoute[] = [
  {
    path: '/dashboard',
    meta: { title: '仪表盘', icon: <Icon name="grid" size="sm" /> },
    component: Dashboard,
  },
  {
    path: '/orders',
    meta: { title: '订单管理', icon: <Icon name="list" size="sm" /> },
    component: Orders,
  },
]`

type Desc = { zh: string; en: string }

const OPTIONS: Array<{ name: string; desc: Desc }> = [
  {
    name: '<项目名>',
    desc: {
      zh: '必填，同时作为目录名与 package.json 的 name；只允许小写字母、数字、-、_ 和 .',
      en: 'Required; used as the directory name and package.json name. Lowercase letters, digits, -, _ and . only.',
    },
  },
  {
    name: '--no-charts',
    desc: {
      zh: '不生成数据分析页，也不安装 ew-solid-charts 与 echarts',
      en: 'Skip the analytics page and the ew-solid-charts / echarts dependencies',
    },
  },
  {
    name: '-h, --help',
    desc: { zh: '查看用法', en: 'Show usage' },
  },
]

export function CliGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const pick = (desc: Desc) => desc[props.lang]

  return (
    <div class="doc-page">
      <h1>create-ew-solid-ui</h1>
      <p class="doc-lead">
        {t(
          '一条命令生成可运行的 Solid.js 后台项目：登录、布局、菜单与页签、CRUD、Schema 表单都已接好，生成后直接在 src 目录里改。',
          'Scaffold a runnable Solid.js admin project in one command: auth, layout, menus and tabs, CRUD and schema forms are wired up; edit src directly afterwards.',
        )}
      </p>

      <div class="doc-note">
        {t(
          '后台方案本身不发 npm，CLI 安装的是模板：生成项目会把后台方案源码放进 src/admin，import 走 @/admin，可以随意修改。',
          'The admin package is not published; the CLI installs a template. The generated project keeps the admin source in src/admin with @/admin imports, so you can rewrite anything.',
        )}
      </div>

      <h2>01 {t('创建项目', 'Create a project')}</h2>
      <p class="doc-lead">
        {t(
          '不传项目名时会交互询问；传了项目名则只询问是否需要图表页。',
          'Without a project name the CLI prompts for it; with a name it only asks about the charts page.',
        )}
      </p>
      <CodeBlock language="bash" code={CREATE_CODE} />
      <CodeBlock language="bash" code={PROMPT_CODE} />

      <h2>02 {t('参数', 'Options')}</h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('参数', 'Option')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {OPTIONS.map(option => (
              <tr>
                <td>
                  <code>{option.name}</code>
                </td>
                <td>{pick(option.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="doc-note">
        {t(
          '目标目录已存在且不为空时会直接报错，不会覆盖已有文件；非交互环境（如 CI）默认包含图表页。',
          'If the target directory exists and is not empty the CLI stops instead of overwriting; in non-interactive environments it includes the charts page by default.',
        )}
      </p>

      <h2>03 {t('生成的项目结构', 'Project structure')}</h2>
      <CodeBlock language="bash" code={STRUCTURE_CODE} />
      <p class="doc-lead">
        {t(
          '后台方案的能力都在 src/admin，业务页面在 src/pages；不需要的页面直接删掉，同时删掉 main.tsx 里对应的路由项即可。',
          'Admin capabilities live in src/admin and your pages in src/pages; delete a page and its route entry in main.tsx to drop it.',
        )}
      </p>

      <h2>04 {t('接入后端', 'Connect your backend')}</h2>
      <p class="doc-lead">
        {t(
          '鉴权与数据都是本地模拟：登录逻辑在 main.tsx 的 onSignIn，列表数据在 src/store/users.ts。',
          'Auth and data are mocked locally: login lives in onSignIn inside main.tsx, list data in src/store/users.ts.',
        )}
      </p>
      <CodeBlock language="tsx" code={BACKEND_CODE} />

      <h2>05 {t('新增页面', 'Add a page')}</h2>
      <p class="doc-lead">
        {t(
          '路由表驱动侧边菜单、面包屑与页签，加一条 routes 配置就多一个页面。',
          'The route table drives the sidebar, breadcrumb and tabs — one routes entry adds a page.',
        )}
      </p>
      <CodeBlock language="tsx" code={ROUTE_CODE} />
      <p class="doc-lead">
        {t(
          '更多布局、权限、CRUD 与图表能力见 ',
          'See ',
        )}
        <a href={`#/${props.lang}/admin`}>{t('后台方案', 'the admin guide')}</a>
        {t(' 一页。依赖版本由 CLI 发布时注入，始终与当前组件库版本对齐。', ' for layout, permissions, CRUD and charts. Dependency versions are injected when the CLI is published, so they always match the library.')}
      </p>
    </div>
  )
}
