# ew-solid-press-theme-ew-solid-ui

`ew-solid-press` 的官方组件库主题：文档站的外观、颜色、圆角与控件全部复用 `ew-solid-ui` 的设计令牌与
组件样式，主题本身只负责文档布局与尺寸。

## 安装

```bash
pnpm add -D ew-solid-press-theme-ew-solid-ui ew-solid-ui
```

`ew-solid-ui` 是 peer 依赖，需要一并安装（`>=0.0.8`）；图片预览需要 `ew-solid-press >=0.0.6-beta.5`，
代码块复制按钮需要 `ew-solid-press >=0.0.6-beta.6`。

## 使用

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  // 可选：换成 ew-solid-ui 的其他暗色主题，默认 dark
  themeConfig: {
    darkTheme: 'ink',
    // 正文图片点击预览，默认开启；false 关闭，或传选项对象
    imagePreview: true,
    // 代码块卡片与复制按钮，默认开启；false 关闭，或传选项对象
    codeBlock: true,
  },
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
  `document.documentElement.dataset.theme`；
- 正文图片预览：`themeConfig.imagePreview` 默认开启，点击 Markdown 图片用 `ew-viewer` 打开，
  同页图片可左右切换；传 `false` 关闭，或传选项对象调整画廊、工具栏、滚轮缩放与缩放区间；
- 代码块增强：Markdown 代码块渲染为卡片并带复制按钮，示例源码的复制按钮在示例工具条上，
  `themeConfig.codeBlock` 可关闭或调整文案、恢复延迟与容器类名。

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

`0.0.7` 起包含导航静态链接整页跳转、404 居中与语言切换回退的修复；`0.0.8-beta.3` 起支持
`themeConfig.imagePreview`；`0.0.8-beta.4` 起支持 `themeConfig.codeBlock` 与代码块复制按钮。

## English

Official `ew-solid-press` theme built on `ew-solid-ui`: navigation, sidebar, outline, footer, search,
home and component pages all use the library's components and design tokens. Install both packages,
set `theme: 'ew-solid-press-theme-ew-solid-ui'`, optionally pick a `themeConfig.darkTheme`, and add
`ssr.noExternal: ['ew-solid-ui']` because the theme ships Solid JSX sources. Colors are customized
through `--ew-*` tokens, layout through `--ew-doc-*` variables. `themeConfig.imagePreview` opens
content images in `ew-viewer` and is on by default; pass `false` or an options object to tune it.
`themeConfig.codeBlock` renders code blocks as cards with a copy button (on by default) and accepts
the same `false | options` shorthand for labels, reset delay and an extra container class.

## License

MIT