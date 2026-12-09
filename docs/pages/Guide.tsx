import { For, Show } from 'solid-js'
import { Button, CodeBlock, Icon, enUS, useLocale, useTheme, zhCN, type LocaleMessages } from 'ew-solid-ui'
import type { Lang } from '../types'
import { COMPONENT_COUNT } from '../version'

const HERO = {
  zh: {
    title: '一套完整的 Solid.js 组件库',
    sub: `${COMPONENT_COUNT} 个组件，外加 ProComponents（ProTable / ProForm / ProLayout / JsonSchemaForm）、bits 动效与 charts 图表；6 套主题、内置中英文文案、零 CSS-in-JS 运行时。`,
    install: '安装',
    quick: '快速开始',
    features: '特性',
  },
  en: {
    title: 'A complete component library for Solid.js',
    sub: `${COMPONENT_COUNT} components plus ProComponents (ProTable / ProForm / ProLayout / JsonSchemaForm), bits effects and ECharts charts — 6 themes, built-in zh/en copy, no CSS-in-JS runtime.`,
    install: 'Install',
    quick: 'Quick start',
    features: 'Features',
  },
}

const FEATURES = [
  {
    icon: 'sun' as const,
    zh: { title: '6 套主题', desc: '纸韵 / 墨夜 / 薄荷 / 樱粉 / 晴空 / 琉璃，只切换 CSS 变量。' },
    en: { title: '6 themes', desc: 'Classic / Ink / Mint / Sakura / Sky / Glass, switched purely by CSS variables.' },
  },
  {
    icon: 'menu' as const,
    zh: { title: 'Headless Hooks', desc: 'useSelect / useModal / useDatePicker 只给行为与 a11y。' },
    en: { title: 'Headless hooks', desc: 'useSelect / useModal / useDatePicker expose behavior and a11y only.' },
  },
  {
    icon: 'info' as const,
    zh: { title: '组件内建 i18n', desc: 'zhCN / enUS 内置，LocaleProvider 一行切换。' },
    en: { title: 'Built-in i18n', desc: 'zhCN / enUS bundled, switch with a single LocaleProvider.' },
  },
  {
    icon: 'image' as const,
    zh: { title: '零运行时样式', desc: '纯 CSS + 设计令牌，可按需引入单组件样式。' },
    en: { title: 'No style runtime', desc: 'Plain CSS plus tokens; import per-component styles on demand.' },
  },
]

const QUICK_CODE = `// main.tsx
import { render } from 'solid-js/web'
import {
  ConfirmHost,
  LocaleProvider,
  ThemeProvider,
  Toasts,
  enUS,
} from 'ew-solid-ui'
import 'ew-solid-ui/styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic">
      <LocaleProvider locale={enUS}>
        <App />
        <Toasts />
        <ConfirmHost />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)`

export function Overview(props: { lang: Lang }) {
  const t = () => HERO[props.lang]

  return (
    <div class="doc-page">
      <section class="doc-hero">
        <p class="doc-hero__eyebrow">Solid.js · TypeScript · CSS Variables</p>
        <h1>ew-solid-ui</h1>
        <p class="doc-hero__sub">{t().title}</p>
        <p class="doc-hero__desc">{t().sub}</p>
        <div class="doc-row">
          <Button variant="primary" href={`#/${props.lang}/components`}>
            {props.lang === 'zh' ? '浏览组件' : 'Browse components'}
          </Button>
          <Button href={`#/${props.lang}/playground`} variant="ghost">
            Playground
          </Button>
        </div>
      </section>

      <section class="doc-section">
        <h2>{t().install}</h2>
        <CodeBlock language="bash" title="Terminal" code="pnpm add ew-solid-ui solid-js" />
        <p class="doc-note">
          {props.lang === 'zh'
            ? 'peerDependency 只有 solid-js ^1.9；样式有两种接法：全量引入 ew-solid-ui/styles.css，或先引 ew-solid-ui/styles/core.css（reset + 令牌 + 主题），再按组件引 ew-solid-ui/components/*.css。'
            : 'The only peer dependency is solid-js ^1.9. For styles, either import ew-solid-ui/styles.css globally, or import ew-solid-ui/styles/core.css (reset + tokens + themes) and then per-component files via ew-solid-ui/components/*.css.'}
        </p>
      </section>

      <section class="doc-section">
        <h2>{t().quick}</h2>
        <CodeBlock language="tsx" code={QUICK_CODE} />
      </section>

      <section class="doc-section">
        <h2>{t().features}</h2>
        <div class="doc-cards">
          <For each={FEATURES}>
            {feature => (
              <div class="doc-card">
                <Icon name={feature.icon} size="lg" color="var(--ew-accent)" />
                <h3>{feature[props.lang].title}</h3>
                <p>{feature[props.lang].desc}</p>
              </div>
            )}
          </For>
        </div>
      </section>

      <section class="doc-section">
        <h2>{props.lang === 'zh' ? '服务端渲染（SSR）' : 'Server-side rendering (SSR)'}</h2>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '纯展示类组件（Icon、Avatar、Tag、Card、DataTable、List、Descriptions、Timeline、Tabs、Progress、Bubble 等）可以直接 renderToString，渲染过程不访问浏览器全局。'
            : 'Presentational components (Icon, Avatar, Tag, Card, DataTable, List, Descriptions, Timeline, Tabs, Progress, Bubble and friends) render fine through renderToString and never touch browser globals.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '表单基础控件已经支持服务端降级：Button、Checkbox、Select、InputField、NumberInput 在服务端调用底层 renderStatic 输出静态标记，首屏就有按钮文字、选项与输入框；DatePicker、Sender、Conversations、Pagination 内部复用这些控件，触发器文字也会随之出现。'
            : 'Form controls now degrade on the server: Button, Checkbox, Select, InputField and NumberInput call the underlying renderStatic so the first response already contains button text, options and inputs. DatePicker, Sender, Conversations and Pagination reuse those controls, so their trigger labels come along.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '重型交互控件不做 SSR 适配：ColorPicker、SliderCaptcha 与播放器不会出现在需要 SEO 的首屏，服务端只保证不访问浏览器全局、不抛错，水合后正常工作。确实要放进公开页时，用 client-only 边界包裹即可，不需要为它们增加静态标记。'
            : 'Heavy interactive widgets are intentionally not SSR-adapted: ColorPicker, SliderCaptcha and the players never sit on a SEO-critical first screen. The server only guarantees they do not touch browser globals or throw; wrap them in a client-only boundary if they must appear on a public page.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '水合说明：客户端挂载时会先清空宿主节点里的静态标记，再交给底层实例，因此不会出现重复渲染。'
            : 'Hydration note: on mount the host node is cleared before the underlying instance is created, so the static markup never duplicates.'}
        </p>
      </section>
    </div>
  )
}

export function ThemeGuide(props: { lang: Lang }) {
  const { themeId, themes, setTheme } = useTheme()
  const labels = () =>
    props.lang === 'zh'
      ? Object.fromEntries(themes.map(theme => [theme.id, theme.name]))
      : { classic: 'Classic', ink: 'Ink', mint: 'Mint', sakura: 'Sakura', sky: 'Sky', glass: 'Glass' }

  return (
    <div class="doc-page">
      <h1>{props.lang === 'zh' ? '主题' : 'Themes'}</h1>
      <p class="doc-lead">
        {props.lang === 'zh'
          ? '主题就是一组 CSS 变量。ThemeProvider 只负责在 documentElement 上写 data-theme（深色主题额外写 data-ew-dark），组件选择器零改动。'
          : 'A theme is just a set of CSS variables. ThemeProvider only writes data-theme (plus data-ew-dark for dark themes) on documentElement; component selectors never change.'}
      </p>

      <div class="doc-theme-grid">
        <For each={themes}>
          {theme => (
            <Button
              variant="ghost"
              class={`doc-theme-card${themeId() === theme.id ? ' doc-theme-card--active' : ''}`}
              onClick={() => setTheme(theme.id)}
            >
              <span
                class="doc-theme-card__swatch"
                style={{ background: theme.vars['--ew-accent'] }}
              />
              <span class="doc-theme-card__name">{labels()[theme.id]}</span>
              <code>{theme.id}</code>
              <Show when={theme.dark}>
                <span class="doc-tag">dark</span>
              </Show>
            </Button>
          )}
        </For>
      </div>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '琉璃（glass）是玻璃主题：页面底色是一层柔和渐变，卡片、弹层、输入框与按钮由 glass.css 加上背景模糊、内圈高光与斜向镜面。全量 styles.css 已内置；若用 core.css + 按组件 CSS，需要额外引入 ew-solid-ui/styles/glass.css。不支持 backdrop-filter 或系统开启“降低透明度”时会回退为实色表面。'
          : 'Glass is the translucent theme: the page is a soft gradient, while cards, popups, inputs and buttons get backdrop blur, an inner rim and a specular sheen from glass.css. It ships inside the full styles.css; with core.css plus per-component files, also import ew-solid-ui/styles/glass.css. Browsers without backdrop-filter, and users who enable reduced transparency, fall back to an opaque surface.'}
      </p>

      <CodeBlock
        language="tsx"
        code={`import { ThemeProvider, useTheme } from 'ew-solid-ui'

<ThemeProvider defaultTheme="classic" storageKey="my-app-theme">
  <App />
</ThemeProvider>

const { themeId, themes, setTheme, resetTheme } = useTheme()
setTheme('ink')`}
      />

      <p class="doc-note">
        {props.lang === 'zh'
          ? '运行时覆写单个变量用 setCssVar：setCssVar("--ew-accent", "#2d8f73")。所有组件只引用 var(--ew-*)，因此不需要重编译样式。'
          : 'Override a single variable at runtime with setCssVar("--ew-accent", "#2d8f73"). Components only reference var(--ew-*), so no style rebuild is needed.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '自定义主题由 useTheme 的 customVars / setCustomTheme / resetCustomTheme 驱动：setCustomTheme 合并变量后切到 custom 主题，ThemeProvider 以 classic 为底，只额外写 --ew-accent、--ew-paper、--ew-card、--ew-ink 四个内联变量，并按 --ew-paper 的亮度同步深浅标记。'
          : 'Custom themes are driven by customVars / setCustomTheme / resetCustomTheme from useTheme: setCustomTheme merges the variables and switches to the custom theme, ThemeProvider keeps classic as the base and only writes four inline variables (--ew-accent, --ew-paper, --ew-card, --ew-ink), deriving the dark flag from the luminance of --ew-paper.'}
      </p>

      <h2>{props.lang === 'zh' ? '设计令牌与组件变量' : 'Design tokens and component variables'}</h2>
      <p class="doc-note">
        {props.lang === 'zh'
          ? '主题之外还有三层可覆写：全局令牌（--ew-accent、--ew-font-size、--ew-radius-sm…）、语义别名（--ew-text-color、--ew-surface、--ew-border-color…），以及每个组件根节点上的组件变量（--ew-card-bg、--ew-card-radius、--ew-card-padding-x…）。'
          : 'Besides themes there are three override layers: global tokens (--ew-accent, --ew-font-size, --ew-radius-sm…), semantic aliases (--ew-text-color, --ew-surface, --ew-border-color…) and per-component variables declared on each component root (--ew-card-bg, --ew-card-radius, --ew-card-padding-x…).'}
      </p>
      <CodeBlock
        language="css"
        code={`/* 1. Global: replace base tokens and every component follows */
:root {
  --ew-accent: #2e6fb4;
  --ew-font-size: 15px;
  --ew-radius-sm: 6px;
}

/* 2. Scoped: only affects one region */
.dark-zone {
  --ew-surface: #212329;
  --ew-text-color: #e8e4dd;
}

/* 3. Component: override the variables declared on the component root */
.my-panel .ew-card {
  --ew-card-bg: transparent;
  --ew-card-border: transparent;
  --ew-card-radius: 0;
}`}
      />
      <p class="doc-note">
        {props.lang === 'zh'
          ? '组件变量命名统一为 --ew-<组件>-<属性>，每个组件样式都在根选择器里用注释块标出可定制项，可直接在 DevTools 里查看并覆写。'
          : 'Component variables follow the --ew-<component>-<property> naming, and each component stylesheet lists its customizable entries in a comment block at the root selector, so you can inspect and override them in DevTools.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '完整的全局令牌与 83 个组件的可定制变量清单，见侧栏「设计变量」。'
          : 'See “Design variables” in the sidebar for the full list of global tokens and customizable variables across 83 components.'}
      </p>

      <h2>{props.lang === 'zh' ? 'Shadow DOM 挂载' : 'Mounting inside Shadow DOM'}</h2>
      <p class="doc-note">
        {props.lang === 'zh'
          ? '组件样式不会自动进入 shadow root；不注入时按钮、输入框、下拉浮层会退回浏览器默认外观，--ew-* 变量与浮层样式也一起丢失。用 ?inline 引入样式插入 shadow root，并且必须排在页面样式之前，页面规则才能压过库的基础样式。'
          : 'Component CSS does not cross into a shadow root by itself; without injecting it, buttons, inputs and dropdowns fall back to browser defaults and the --ew-* variables and popup styles are lost. Import the CSS with ?inline, append it to the shadow root and keep it before your page styles so page rules can still override the base.'}
      </p>
      <CodeBlock
        language="ts"
        code={`import baseCss from 'ew-solid-ui/styles.css?inline'
// 只用 core + 按组件样式时逐个引入 / With core plus per-component files, import them one by one
import coreCss from 'ew-solid-ui/styles/core.css?inline'
import buttonCss from 'ew-solid-ui/styles/button.css?inline'

const host = document.createElement('div')
const shadow = host.attachShadow({ mode: 'open' })
const style = document.createElement('style')
style.textContent = baseCss
// 顺序：库样式在前，页面样式在后，后者才能覆盖前者
// Order: library styles first, page styles after, so the page can override the base
shadow.append(style, pageStyle, stage)`}
      />
      <p class="doc-note">
        {props.lang === 'zh'
          ? '浮层类组件（Popover / Tooltip / Select 下拉等）默认挂到 document.body，位于 shadow root 之外：要么在 document 里也保留一份库样式，要么把浮层容器一并放进 shadow 并在 :root 上重设 --ew-* 变量。'
          : 'Overlays (Popover / Tooltip / Select dropdowns and friends) mount on document.body, outside the shadow root: either keep a copy of the library CSS on the document, or bring the overlay container into the shadow and redefine the --ew-* variables on :root.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '需要按 JSON Schema 生成表单时，使用 ew-solid-pro 的 JsonSchemaForm（真实复用库内控件），见侧栏「JSON Schema 表单」。'
          : 'To render forms from a JSON Schema, use JsonSchemaForm from ew-solid-pro (it reuses the real library controls); see "JSON Schema Form" in the sidebar.'}
      </p>
    </div>
  )
}

const CUSTOM_LOCALE_CODE = `import { LocaleProvider, zhCN, type LocaleMessages } from 'ew-solid-ui'

const ja: LocaleMessages = {
  ...zhCN,
  pagination: { ...zhCN.pagination, prev: '前へ', next: '次へ' },
  datePicker: { ...zhCN.datePicker, today: '今日', weekdays: ['日', '月', '火', '水', '木', '金', '土'] },
}

<LocaleProvider locale={ja}>
  <App />
</LocaleProvider>`

export function I18nGuide(props: { lang: Lang; onLocale: (lang: Lang) => void }) {
  const t = useLocale()

  return (
    <div class="doc-page">
      <h1>{props.lang === 'zh' ? '国际化' : 'Internationalization'}</h1>
      <p class="doc-lead">
        {props.lang === 'zh'
          ? '组件内置中文与英文文案（表格空态、分页、日期面板、确认框、取色器按钮等）。用 LocaleProvider 切换，或传入自定义语言包。显式传入的 props 永远优先于语言包。'
          : 'Components ship with Chinese and English copy (empty states, pagination, date panels, confirm dialogs, color picker buttons…). Switch via LocaleProvider or pass a custom dictionary. Explicit props always win over the dictionary.'}
      </p>

      <div class="doc-row">
        <Button variant="primary" onClick={() => props.onLocale('en')}>
          English
        </Button>
        <Button onClick={() => props.onLocale('zh')}>中文</Button>
        <span class="doc-note">
          {props.lang === 'zh' ? '当前语言：' : 'Current locale: '}
          {props.lang === 'zh' ? '简体中文' : 'English'}
        </span>
      </div>

      <div class="doc-preview">
        <div class="doc-row">
          <span class="doc-note">{t.pagination.info(186, 2, 19)}</span>
        </div>
      </div>

      <h2>{props.lang === 'zh' ? '自定义语言包' : 'Custom dictionary'}</h2>
      <CodeBlock language="ts" code={CUSTOM_LOCALE_CODE} />

      <p class="doc-note">
        {props.lang === 'zh'
          ? `内置语言包：zhCN（${Object.keys(zhCN).length} 个分组）、enUS（${Object.keys(enUS).length} 个分组），类型为 LocaleMessages。`
          : `Bundled dictionaries: zhCN (${Object.keys(zhCN).length} groups) and enUS (${Object.keys(enUS).length} groups), typed as LocaleMessages.`}
      </p>
    </div>
  )
}
