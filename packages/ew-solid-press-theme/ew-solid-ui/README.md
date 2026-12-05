# ew-solid-press-theme-ew-solid-ui

`ew-solid-press` 的官方组件库主题：文档站的外观、颜色、圆角与控件全部复用 `ew-solid-ui` 的设计令牌与
组件样式，主题本身只负责文档布局与尺寸。

## 安装

```bash
pnpm add -D ew-solid-press-theme-ew-solid-ui ew-solid-ui
```

`ew-solid-ui` 是 peer 依赖，需要一并安装（`>=0.0.8`）。

## 使用

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  // 可选：换成 ew-solid-ui 的其他暗色主题，默认 dark
  themeConfig: { darkTheme: 'ink' },
  // 主题以源码形式发布 Solid JSX，构建时交给项目的打包器处理
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
})
```

主题入口已经引入 `ew-solid-ui/styles.css` 与自身布局样式，不需要再手动引入 CSS。框架会从项目根解析
主题包的 `package.json`，因此 `theme` 直接写包名即可。

## 包含什么

- 完整外壳：顶部导航、可折叠侧栏、右侧大纲、页脚与基于 `minisearch` 的搜索；
- 页面：`Home`、`DocPage` / `PageLayout`、`ComponentPage`、`NotFound`；
- 单独导出的 `Nav`、`Sidebar`、`Aside`、`Footer`、`Search`，需要替换某一块时可以只接管局部；
- 明暗两套外观：深色由 `theme-config.darkTheme` 指定（如 `dark` / `ink`），写入
  `document.documentElement.dataset.theme`。

## 自定义

主题把文档站令牌映射到 `ew-solid-ui` 的设计令牌，改配色优先改后者：

```css
:root {
  --ew-accent: #0055ff;
  --ew-accent-soft: rgba(0, 85, 255, 0.12);
  --ew-radius-md: 10px;
}
```

常用的文档站变量也可以直接覆盖：

| 变量 | 作用 |
| --- | --- |
| `--ew-doc-bg` / `--ew-doc-surface` | 页面背景与卡片背景 |
| `--ew-doc-text` / `--ew-doc-muted` | 正文与次要文字 |
| `--ew-doc-border` | 描边 |
| `--ew-doc-accent` / `--ew-doc-accent-weak` | 强调色与弱化强调色 |
| `--ew-doc-nav-h` | 顶部导航高度，默认取 `--ew-layout-header-height` |
| `--ew-doc-sidebar-w` / `--ew-doc-aside-w` | 侧栏与大纲宽度 |
| `--ew-doc-max` | 正文最大宽度，默认 `820px` |

## 版本

`0.0.7` 起包含导航静态链接整页跳转、404 居中与语言切换回退的修复。

## English

Official `ew-solid-press` theme built on `ew-solid-ui`: navigation, sidebar, outline, footer, search,
home and component pages all use the library's components and design tokens. Install both packages,
set `theme: 'ew-solid-press-theme-ew-solid-ui'`, optionally pick a `themeConfig.darkTheme`, and add
`ssr.noExternal: ['ew-solid-ui']` because the theme ships Solid JSX sources. Colors are customized
through `--ew-*` tokens, layout through `--ew-doc-*` variables.

## License

MIT