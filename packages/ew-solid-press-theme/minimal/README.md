# ew-solid-press-theme-minimal

`ew-solid-press` 的极简主题：系统字体、单一强调色、原生元素，除框架本身与 `minisearch` 外不依赖任何
组件库。它同时是自建主题包时的参考实现。

## 安装

```bash
pnpm add -D ew-solid-press-theme-minimal
```

## 使用

把 `theme` 指向包名即可，框架会从项目根解析它的 `package.json`：

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-minimal',
})
```

主题入口已经引入自己的样式表（`src/styles.css`），不需要再手动引入 CSS。

## 包含什么

- 完整外壳：顶部导航、侧栏、大纲、页脚与搜索（`minisearch`），支持 `themeConfig` 与多语言前缀；
- 页面：`Layout`、`Home`、`DocPage` / `PageLayout`、`ComponentPage`、`NotFound`；
- 明暗两套令牌，`[data-theme='dark']` 下自动切换，与 `themeConfig.darkTheme` 一致。

## 自定义

主题的配色与排版都通过 CSS 变量控制，在自己的样式里覆盖即可：

```css
:root {
  --ewp-bg: #ffffff;
  --ewp-surface: #f6f7f9;
  --ewp-text: #1f2328;
  --ewp-muted: #656d76;
  --ewp-border: #d8dee4;
  --ewp-accent: #2563eb;
  --ewp-radius: 8px;
  --ewp-content: 760px;
  --ewp-font: ui-sans-serif, system-ui, sans-serif;
  --ewp-mono: ui-monospace, SFMono-Regular, monospace;
}

[data-theme='dark'] {
  --ewp-bg: #0d1117;
  --ewp-accent: #6ea8fe;
}
```

## 自己写一个主题

`ew-solid-press` 的主题就是一组组件，`theme` 也可以直接指向本地入口：

```ts
theme: { entry: './theme/index.ts', css: './theme/styles.css' }
```

本包的源码可以当作最小示例：`Layout.tsx` 负责外壳，`DocPage.tsx` 负责文章与 404，`Home.tsx` 与
`ComponentPage.tsx` 分别对应首页和组件文档页，`styles.css` 只有一份令牌与基础排版。

## English

Dependency-free minimal theme for `ew-solid-press`: system fonts, a single accent color and native
elements. Install it and set `theme: 'ew-solid-press-theme-minimal'`; styles ship with the entry.
Colors and spacing are CSS variables (`--ewp-*`), light and dark tokens are both included. The source
doubles as a reference implementation for writing your own theme package.

## License

MIT