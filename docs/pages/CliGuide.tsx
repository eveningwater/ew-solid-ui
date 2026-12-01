import { CodeBlock } from 'ew-solid-ui'
import type { Lang } from '../types'

const CREATE_CODE = `# 后台方案（默认模板）
pnpm create ew-solid-ui my-admin

# 在线 AI 对话
pnpm create ew-solid-ui my-chat --template chat

# npm 需要多一个 -- 才能把参数透传给脚手架
npm create ew-solid-ui@latest my-chat -- --template chat

cd my-chat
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

const CHAT_STRUCTURE_CODE = `my-chat
├── src
│   ├── ChatApp.tsx   # 会话列表 + 消息区 + 输入框的完整实现
│   ├── request.ts    # OpenRouter 流式请求 / 本地演示回复
│   ├── storage.ts    # 会话与设置的 localStorage 持久化
│   ├── i18n.ts       # 中英文案
│   ├── config.ts     # API_KEY / MODEL / BASE_URL
│   └── main.tsx      # Provider 与 toast / confirm 宿主
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts`

const CHAT_CONFIG_CODE = `// src/config.ts：填了 Key 走真实模型，留空则是本地演示回复
export const API_KEY = 'sk-or-v1-...'
export const BASE_URL = 'https://openrouter.ai/api/v1/chat/completions'

// 内置 8 个 OpenRouter 免费模型（:free），页面「设置」里可下拉切换
export const MODELS = [
  { id: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning', desc: '速度最快' },
  { id: 'minimax/minimax-m3.1-flash:free', label: 'MiniMax M3.1 Flash', desc: '中文表现好' },
  // ...
]

export const MODEL = MODELS[0].id`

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
    name: '--template admin|chat',
    desc: {
      zh: '选择模板，默认 admin；chat 生成在线 AI 对话项目，文档站的#/chat 页面就是同一份源码',
      en: 'Pick a template (default admin). chat scaffolds an online AI chat app — the same source that powers the #/chat page of this site',
    },
  },
  {
    name: '--no-charts',
    desc: {
      zh: '不生成数据分析页，也不安装 ew-solid-charts 与 echarts（仅 admin 模板）',
      en: 'Skip the analytics page and the ew-solid-charts / echarts dependencies (admin template only)',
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
          '目标目录已存在且不为空时会直接报错，不会覆盖已有文件；非交互环境（如 CI）默认包含图表页。用 npm 时参数要写在 -- 之后，例如 npm create ew-solid-ui@latest my-chat -- --template chat。',
          'If the target directory exists and is not empty the CLI stops instead of overwriting; in non-interactive environments it includes the charts page by default. With npm, put flags after --, e.g. npm create ew-solid-ui@latest my-chat -- --template chat.',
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

      <h2>06 {t('在线对话模板', 'AI chat template')}</h2>
      <p class="doc-lead">
        {t(
          '--template chat 生成一个开箱即用的在线对话应用：会话列表、流式回答、Markdown 渲染、停止与重新生成、导出、深浅色与中英文案都已接好。',
          '--template chat scaffolds a ready-to-run chat app: conversation list, streaming answers, Markdown rendering, stop / regenerate, export, light-dark and zh/en copy.',
        )}
      </p>
      <CodeBlock language="bash" code={CHAT_STRUCTURE_CODE} />
      <p class="doc-lead">
        {t(
          '没有配置 Key 时是本地演示模式，填了 Key 直接走真实模型；页面右上角的「设置」也能临时填写，只存在浏览器 localStorage。',
          'Without a key it runs in demo mode; with a key it talks to the real model. The settings dialog in the top-right also accepts a key, stored in localStorage only.',
        )}
      </p>
      <p class="doc-lead">
        {t(
          '模型在「设置」里下拉选择，内置 8 个 OpenRouter 免费模型（:free），每个都带一句说明。',
          'Pick the model from a dropdown in settings: eight free OpenRouter models (:free) are built in, each with a one-line description.',
        )}
      </p>
      <CodeBlock language="ts" code={CHAT_CONFIG_CODE} />
      <p class="doc-lead">
        {t('在线效果见 ', 'See it live on ')}
        <a href={`#/${props.lang}/chat`}>{t('AI 在线对话', 'the AI chat page')}</a>
        {t(
          '，它与生成的模板共用同一份 ChatApp 源码。',
          ' — the docs page and the template share one ChatApp source.',
        )}
      </p>
    </div>
  )
}
