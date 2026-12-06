import { Button, CodeBlock, Icon } from 'ew-solid-ui'
import { ApiTable, type ApiRow } from '../components/GuideTable'
import type { Lang } from '../types'

/** 相对站点根路径：GitHub Pages 与国内镜像各自解析到自己的 /ew-solid-press/ */
const PRESS_DOCS_URL = './ew-solid-press/'
const PRESS_REPO_URL = 'https://github.com/eveningwater/ew-solid-ui/tree/main/packages/ew-solid-press'

const QUICK_START_CODE = `pnpm dlx ew-solid-press init my-docs --theme ew-solid-ui
cd my-docs
pnpm install
pnpm dev`

const CONFIG_CODE = `import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  base: '/docs/',
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
  },
  theme: 'ew-solid-press-theme-ew-solid-ui',
  themeConfig: {
    darkTheme: 'ink',
    nav: [{ text: '指南', link: '/guide/getting-started' }],
  },
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
})`

const COMMANDS_CODE = `ew-solid-press dev      # 开发服务器，支持 HMR
ew-solid-press build    # 预渲染全部路由
ew-solid-press preview  # 预览构建产物`

const FEATURES: ApiRow[] = [
  {
    name: 'SSG',
    desc: {
      zh: '逐页预渲染并输出真实 HTML，深层链接刷新不 404，客户端按需 hydration。',
      en: 'Pre-renders every route to real HTML, so deep links never 404; hydration happens on the client.',
    },
  },
  {
    name: 'Component docs',
    desc: {
      zh: '从组件数据与 demos 自动生成文档页、属性表、示例代码与版本角标。',
      en: 'Generates component pages, prop tables, demo code and version badges from component data.',
    },
  },
  {
    name: 'Plugins',
    desc: {
      zh: 'configResolved / markdownIt / transformHtml / extendRoutes / buildStart / buildEnd，按 enforce 排序。',
      en: 'configResolved, markdownIt, transformHtml, extendRoutes, buildStart and buildEnd, ordered by enforce.',
    },
  },
  {
    name: 'i18n',
    desc: {
      zh: '多语言内容目录、语言级 themeConfig、站内链接自动补前缀，切换语言停留在当前页。',
      en: 'Localized content, per-locale themeConfig, locale-aware in-site links and page-preserving language switching.',
    },
  },
  {
    name: 'Theme',
    desc: {
      zh: '内置令牌化默认主题，也可安装 ew-solid-ui 主题包复用组件库组件与设计变量。',
      en: 'A token-driven default theme, or install the ew-solid-ui theme package to reuse its components and design tokens.',
    },
  },
  {
    name: 'Search & SEO',
    desc: {
      zh: '本地搜索索引、canonical、sitemap.xml 与 404 页面开箱即用。',
      en: 'Local search index, canonical links, sitemap.xml and a 404 page are built in.',
    },
  },
]

export function PressGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  return (
    <div class="doc-page">
      <h1>ew-solid-press</h1>
      <p class="doc-lead">
        {t(
          'ew-solid-press 是基于 Solid.js + Vite 的静态文档框架，也是本站使用的文档系统。它负责 Markdown 渲染、组件文档页、多语言、搜索与预渲染，ew-solid-ui 则作为它的官方主题提供组件与设计令牌。',
          'ew-solid-press is a static documentation framework built on Solid.js and Vite — the same system that powers this site. It handles Markdown, component pages, i18n, search and pre-rendering, while ew-solid-ui provides the components and design tokens through its official theme.',
        )}
      </p>

      <div class="doc-page__actions">
        <Button variant="primary" href={PRESS_DOCS_URL} target="_blank" rel="noreferrer">
          <Icon name="bookmark" size="sm" />
          {t('打开官方文档', 'Open the official docs')}
        </Button>
        <Button variant="plain" href={PRESS_REPO_URL} target="_blank" rel="noreferrer">
          <Icon name="github" size="sm" />
          {t('查看源码', 'View source')}
        </Button>
      </div>

      <h2>01 {t('创建站点', 'Create a site')}</h2>
      <p class="doc-lead">
        {t(
          '用脚手架生成一个带 ew-solid-ui 主题的文档站，再按需替换内容目录与配置。需要 Node.js ^20.10.0 或 >=22.12.0；使用 Vite 7/8 时需 ^20.19.0 或 >=22.12.0。',
          'Scaffold a docs site wired with the ew-solid-ui theme, then replace the content and config as needed. Requires Node.js ^20.10.0 or >=22.12.0; with Vite 7/8 use ^20.19.0 or >=22.12.0.',
        )}
      </p>
      <CodeBlock language="bash" code={QUICK_START_CODE} />

      <h2>02 {t('配置示例', 'Configuration')}</h2>
      <p class="doc-lead">
        {t(
          '配置文件为 ew-solid-press.config.ts。主题、多语言、导航与插件都在这里声明。',
          'The config lives in ew-solid-press.config.ts, where themes, locales, navigation and plugins are declared.',
        )}
      </p>
      <CodeBlock language="ts" code={CONFIG_CODE} />
      <CodeBlock language="bash" code={COMMANDS_CODE} />

      <h2>03 {t('核心能力', 'Core capabilities')}</h2>
      <ApiTable
        lang={props.lang}
        rows={FEATURES}
        nameTitle={t('能力', 'Capability')}
        descTitle={t('说明', 'Description')}
        hideType
        hideDefault
      />

      <h2>04 {t('与 ew-solid-ui 的关系', 'Relationship with ew-solid-ui')}</h2>
      <p class="doc-lead">
        {t(
          '两者可以独立使用：只装 ew-solid-press 也能用内置主题写文档；把主题指向 ew-solid-press-theme-ew-solid-ui，就能让文档站与组件库共享同一套按钮、图标、锚点、返回顶部与设计变量。',
          'They work independently: ew-solid-press alone ships a complete default theme, and pointing the theme at ew-solid-press-theme-ew-solid-ui lets the docs share buttons, icons, anchors, back-to-top and design tokens with the library.',
        )}
      </p>
      <p class="doc-lead">
        {t('完整指南、插件 API 与主题契约见 ', 'Full guides, the plugin API and the theme contract live at ')}
        <a href={PRESS_DOCS_URL} target="_blank" rel="noreferrer">
          {t('ew-solid-press 文档站', 'the ew-solid-press docs')}
        </a>
        {t('。', '.')}
      </p>
    </div>
  )
}