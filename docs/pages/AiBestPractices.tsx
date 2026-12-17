import { CodeBlock } from 'ew-solid-ui'
import { ApiTable, type ApiRow } from '../components/GuideTable'
import type { Lang } from '../types'

const SOLID_CODE = `// Solid：属性是访问器，不是 React 的 state 快照
const [keyword, setKeyword] = createSignal('')

<input
  class="search"                 // class，不是 className
  value={keyword()}
  onInput={event => setKeyword(event.currentTarget.value)}  // 输入用 onInput
/>

<Show when={keyword()}>…</Show>
<For each={rows()}>{row => <Row item={row} />}</For>`

const COMPOSE_CODE = `import { Button, Card, Icon, Tooltip } from 'ew-solid-ui'

// 卡片整块可点：用 Link 的 bare，而不是 <a> 套一堆覆盖样式
<Link bare href={detailHref} class="day-card">
  <Card bare bodyStyle={{ gap: '8px' }}>
    <Text strong>{title}</Text>
    <Text type="secondary">{summary}</Text>
  </Card>
</Link>

// 触发器需要自定义盒子：用宿主出口，不写业务选择器
<Tooltip content="保存" hostClass="toolbar-host" hostStyle={{ display: 'contents' }}>
  <Button variant="ghost" aria-label="保存"><Icon name="save" /></Button>
</Tooltip>`

const FORM_CODE = `import { Field, InputField, Select, Switch } from 'ew-solid-ui'

const [email, setEmail] = createSignal('')
const [env, setEnv] = createSignal('prod')
const [enabled, setEnabled] = createSignal(false)

<InputField
  label="邮箱"
  hint="用于接收通知"
  value={email()}
  placeholder="you@example.com"
  onInput={setEmail}
/>

<Field label="环境">
  <Select
    value={env()}
    options={[{ label: '生产', value: 'prod' }, { label: '预发', value: 'stage' }]}
    onSelect={setEnv}
  />
</Field>

// 整行可点、可访问名称都来自 label
<Switch label="启用定时任务" checked={enabled()} onChange={setEnabled} />`

const STYLE_CODE = `# 全量：一个入口，体积最大
import 'ew-solid-ui/styles.css'

# 按需：core 提供 reset + 令牌 + 主题，组件样式逐个引入
# 每个组件文件顶部已 @import 依赖的组件，不必手动补 button / icon
import 'ew-solid-ui/styles/core.css'
import 'ew-solid-ui/components/button.css'
import 'ew-solid-ui/components/select.css'`

const PRO_CODE = `import { ProTable, ProForm, JsonSchemaForm } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

// 列与字段用 schema 描述，不要为每个页面重写一套表格 / 表单
const columns = [
  { title: '名称', dataIndex: 'name' },
  { title: '状态', dataIndex: 'status' },
]

<ProTable columns={columns} request={fetchRows} rowKey="id" />
<JsonSchemaForm schema={schema} value={value()} onChange={setValue} />`

const CHART_CODE = `import { Chart } from 'ew-solid-charts'
import 'ew-solid-charts/styles.css'

// ECharts 是 peer 依赖；容器必须有确定高度
<Chart
  type="line"
  style={{ height: '280px' }}
  series={[{ name: '访问量', data: [120, 180, 150, 240] }]}
/>`

const PRESS_CODE = `import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  markdown: { math: true },
  themeConfig: {
    darkTheme: 'ink',
    codeBlock: { highlight: true },
  },
})`

const PRESS_HIGHLIGHT_CODE = `// 站点自己注册高亮器；运行时包不内置高亮依赖
import { setCodeHighlighter } from 'ew-solid-press/runtime'
import hljs from 'highlight.js'

setCodeHighlighter(code => hljs.highlightAuto(code).value)`

const ADMIN_CODE = `// 样式顺序：核心包 → pro → bits → charts → admin
import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-ui-admin/styles.css'

import { AdminProvider } from 'ew-solid-ui-admin'
import { AdminRouter } from 'ew-solid-ui-admin/router'

<AdminProvider>
  <AdminRouter routes={routes} />
</AdminProvider>`

const CLI_CODE = `# 交互式创建
pnpm create ew-solid-ui my-app

# 直接选模板：admin（后台）/ full（完整 RBAC）/ chat（AI 对话）/ minimal
pnpm create ew-solid-ui my-admin --template admin
pnpm create ew-solid-ui my-chat --template chat

# 不要图表页
pnpm create ew-solid-ui my-app --no-charts`

const PROMPT_CODE = `在 ew-solid-ui 项目里实现 <需求>。

约定：
- Solid.js 语法：class / onInput / createSignal，不要 React 写法
- 优先使用 ew-solid-ui 组件，不写原生 button / input / select / svg
- 样式入口：import 'ew-solid-ui/styles.css'；按需时用 styles/core.css + components/*.css
- 主题只覆盖 --ew-* 变量，不覆盖 .ew-* 组件选择器
- 布局容器用 Link/Card/Layout 的 bare，浮层宿主用 Tooltip/Popover 的 hostClass
- 新 API 标注 since，文档与中英文 CHANGELOG 同步

先给改动文件清单，再给实现。`

const PACKAGES: ApiRow[] = [
  {
    name: 'ew-solid-ui',
    desc: {
      zh: '核心包：组件、6 套主题、headless、图标、中英文文案；样式走 styles.css 或 core + 按需。',
      en: 'Core package: components, 6 themes, headless, icons and locales; styles via styles.css or core plus per-component files.',
    },
  },
  {
    name: 'ew-solid-pro',
    desc: {
      zh: 'ProTable / ProForm / ProLayout / JsonSchemaForm；schema 驱动，单独引入 ew-solid-pro/styles.css。',
      en: 'ProTable / ProForm / ProLayout / JsonSchemaForm; schema-driven, with its own ew-solid-pro/styles.css.',
    },
  },
  {
    name: 'ew-solid-bits',
    desc: {
      zh: '动效与装饰组件；不承载关键交互，关键信息不要只放在装饰层里。',
      en: 'Motion and decorative components; never put critical interaction or information only inside them.',
    },
  },
  {
    name: 'ew-solid-charts',
    desc: {
      zh: 'ECharts 封装；echarts 是 peer，容器要有确定高度，SSR 下按客户端组件处理。',
      en: 'ECharts wrappers; echarts is a peer, containers need a fixed height, and they are client-only under SSR.',
    },
  },
  {
    name: 'ew-solid-press',
    desc: {
      zh: '文档框架；主题指向 ew-solid-press-theme-ew-solid-ui，数学公式与代码高亮都在 themeConfig 里声明。',
      en: 'Docs framework; point the theme at ew-solid-press-theme-ew-solid-ui and declare math and highlighting in themeConfig.',
    },
  },
  {
    name: 'ew-solid-ui-admin',
    desc: {
      zh: '后台方案，不发 npm；由 CLI 模板生成到 src/admin，样式在核心包之后引入。',
      en: 'Admin solution, not published; the CLI template writes it to src/admin and its styles load after the core packages.',
    },
  },
  {
    name: 'create-ew-solid-ui',
    desc: {
      zh: '脚手架；admin / full / chat / minimal 四套模板，团队统一从一个模板起步。',
      en: 'Scaffold; admin / full / chat / minimal templates, so a team starts from one baseline.',
    },
  },
  {
    name: 'ew-viewer / ew-auto-image / ew-audio-player / ew-video-player-pro',
    desc: {
      zh: '媒体工具包，可独立使用，也可通过核心包对应组件接入；播放器客户端渲染。',
      en: 'Media utilities usable standalone or through the core components; the players render on the client only.',
    },
  },
]

const CHECKLIST: ApiRow[] = [
  {
    name: '禁止 React 写法',
    desc: { zh: 'class / onInput / 访问器调用；不要用 className、useState、useEffect。', en: 'Use class / onInput / accessor calls; no className, useState or useEffect.' },
  },
  {
    name: '禁止原生控件',
    desc: { zh: 'button / input / select / textarea / svg 先用组件库对应组件。', en: 'Replace native button / input / select / textarea / svg with library components first.' },
  },
  {
    name: '主题只改变量',
    desc: { zh: '覆盖 --ew-* 与组件变量，不改 .ew-* 选择器和内部 DOM 结构。', en: 'Override --ew-* and component variables, never .ew-* selectors or internal DOM.' },
  },
  {
    name: '布局用 bare',
    desc: { zh: 'Link / Card / Layout 子组件需要裸容器时用 bare，不写 :has 或固定宽度补丁。', en: 'Use bare on Link / Card / Layout children instead of :has or fixed-width patches.' },
  },
  {
    name: '浮层用宿主出口',
    desc: { zh: 'Tooltip / Popover 用 hostClass / hostStyle 调整宿主盒子。', en: 'Use hostClass / hostStyle on Tooltip / Popover for host box tweaks.' },
  },
  {
    name: '样式入口明确',
    desc: { zh: '全量 styles.css，或 core + components/*.css；core 已含主题与 vendor 变量桥接，不要再手引 styles/vendor/*。', en: 'Either the full styles.css or core plus components/*.css; core already ships themes and the vendor variable bridge, so do not import styles/vendor/* yourself.' },
  },
  {
    name: '客户端组件防护',
    desc: { zh: 'ColorPicker / SliderCaptcha / 播放器 / Canvas 在 SSR 下用 isServer 守卫。', en: 'Guard ColorPicker / SliderCaptcha / players / Canvas with isServer under SSR.' },
  },
  {
    name: '版本与日志',
    desc: { zh: '新 API 标 since，中英文 CHANGELOG 同步，beta 走 tag 发布。', en: 'Mark new APIs with since, keep both CHANGELOGs in sync and release betas through tags.' },
  },
]

export function AiBestPracticesGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  return (
    <div class="doc-page">
      <h1>{t('AI 最佳实践', 'AI best practices')}</h1>
      <p class="doc-lead">
        {t(
          '这一页面向业务开发者，覆盖 ew-solid-ui 的全部包与官方模板：核心库、pro、bits、charts、press、admin、CLI 与媒体工具。目标是让手写代码和 AI 生成的代码都遵循同一套约定，减少「能跑但难维护」的接入方式。',
          'This page is for application developers and covers every ew-solid-ui package and official template: core, pro, bits, charts, press, admin, the CLI and the media utilities. The goal is one set of conventions for hand-written and AI-generated code alike, avoiding code that runs but is hard to maintain.',
        )}
      </p>

      <div class="doc-note">
        {t(
          '每条规则都对应一个真实接入坑：布局被组件默认样式压住、主题变量没生效、按需样式漏引、SSR 下播放器报错。下面按包分组，先给通用规则，再给每个包的专属约定。',
          'Each rule maps to a real integration pitfall: layout fighting component defaults, theme variables not applying, missing per-component styles, or a player crashing under SSR. Rules are grouped by package, starting with the shared ones.',
        )}
      </div>

      <h2>01 {t('所有包通用', 'Shared rules')}</h2>
      <p class="doc-lead">
        {t(
          'Solid 不是 React，这是 AI 生成代码最容易出错的地方；其次才是组件选择与样式接入。',
          'Solid is not React — that is where AI-generated code fails first, followed by component choice and style wiring.',
        )}
      </p>
      <CodeBlock language="tsx" code={SOLID_CODE} />
      <ApiTable lang={props.lang} rows={PACKAGES} nameTitle={t('包', 'Package')} descTitle={t('使用约定', 'Convention')} hideType hideDefault />

      <h2>02 ew-solid-ui {t('核心包', 'Core package')}</h2>
      <p class="doc-lead">
        {t(
          '核心包优先解决「组合」而不是「重写」。布局容器用 bare，浮层宿主用 hostClass / hostStyle，表单用 label 与 Field，响应式列表用 auto-fit。',
          'The core package is about composition, not rewriting. Use bare for layout containers, hostClass / hostStyle for floating hosts, label and Field for forms, and auto-fit for responsive lists.',
        )}
      </p>
      <CodeBlock language="tsx" code={COMPOSE_CODE} />
      <CodeBlock language="tsx" code={FORM_CODE} />
      <CodeBlock language="bash" code={STYLE_CODE} />

      <h2>03 ew-solid-pro</h2>
      <p class="doc-lead">
        {t(
          'Pro 组件用 schema 描述列与字段，页面只组装数据与动作；不要为每个页面复制一套表格或表单。Pro 与核心包共享同一套设计令牌，主题变量一次生效。',
          'Pro components describe columns and fields with a schema, so pages only assemble data and actions; never copy a table or form per page. Pro shares the core tokens, so theme overrides apply once.',
        )}
      </p>
      <CodeBlock language="tsx" code={PRO_CODE} />

      <h2>04 bits / charts / {t('媒体包', 'media packages')}</h2>
      <p class="doc-lead">
        {t(
          'bits 是装饰层，不承载关键交互；charts 依赖 echarts peer，容器必须有确定高度。播放器、Canvas、取色器与滑块验证码都是客户端组件，SSR 下要用 isServer 守卫。',
          'bits is decoration and should not carry critical interaction; charts depend on the echarts peer and need a sized container. Players, Canvas, ColorPicker and SliderCaptcha are client-only, so guard them with isServer under SSR.',
        )}
      </p>
      <CodeBlock language="tsx" code={CHART_CODE} />

      <h2>05 ew-solid-press {t('与主题包', 'and themes')}</h2>
      <p class="doc-lead">
        {t(
          '文档站的数学公式、代码高亮与 since 角标都在配置里声明。运行时包不内置高亮依赖，站点需要自己注册高亮器；主题包负责样式，不要复制主题 CSS 到业务目录。',
          'Math, code highlighting and since badges are declared in the docs config. The runtime bundles no highlighter, so the site registers one; themes own the styles, so never copy theme CSS into the app.',
        )}
      </p>
      <CodeBlock language="ts" code={PRESS_CODE} />
      <CodeBlock language="ts" code={PRESS_HIGHLIGHT_CODE} />

      <h2>06 Admin {t('与 CLI 模板', 'and CLI templates')}</h2>
      <p class="doc-lead">
        {t(
          '后台方案不发 npm，CLI 把源码写进 src/admin，import 走 @/admin，可以直接改。样式顺序固定为 核心包 → pro → bits → charts → admin，顺序错了会出现变量被覆盖。',
          'The admin solution is not published; the CLI writes its source to src/admin with @/admin imports so it can be edited. Load styles in the order core → pro → bits → charts → admin, or variables get overridden.',
        )}
      </p>
      <CodeBlock language="tsx" code={ADMIN_CODE} />
      <CodeBlock language="bash" code={CLI_CODE} />

      <h2>07 {t('与 AI 助手协作的提示词', 'Prompt template for AI assistants')}</h2>
      <p class="doc-lead">
        {t(
          '把下面的约定贴进需求开头，比事后修 AI 生成的 React 写法更省时间。站点根目录的 llms.txt 也提供同样的规则与组件索引，可直接交给编码助手读取。',
          'Paste these conventions at the top of the request; it is cheaper than fixing React-style output afterwards. The site also serves llms.txt with the same rules and a component index for coding assistants.',
        )}
      </p>
      <CodeBlock language="text" code={PROMPT_CODE} />

      <h2>08 {t('提交前自查', 'Pre-commit checklist')}</h2>
      <ApiTable lang={props.lang} rows={CHECKLIST} nameTitle={t('检查项', 'Check')} descTitle={t('要求', 'Requirement')} hideType hideDefault />
    </div>
  )
}