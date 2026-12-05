---
title: 主题
description: 内置主题、ew-solid-ui 主题包与自定义主题
---

## 内置主题

默认主题随包提供，除 Solid.js 外没有额外运行时依赖：

```ts
export default defineDocsConfig({
  title: '我的文档',
  theme: 'default',
})
```

`themeConfig` 控制外壳：`logo`、`nav`、`sidebar`、`outline`、`search`、`footer`、`socialLinks`、
`darkTheme`。布局样式基于令牌（`--ew-doc-*`），覆盖时只需设置 CSS 变量。

## 官方主题

| 包名 | 外观 | 运行时依赖 |
| --- | --- | --- |
| `ew-solid-press-theme-ew-solid-ui` | 基于 ew-solid-ui 的组件库外观 | `ew-solid-ui`、`minisearch` |
| `ew-solid-press-theme-minimal` | 系统字体、单一强调色、原生元素 | 仅 `minisearch` |
| `ew-solid-press-theme-skins` | 六套配色皮肤 + 取色器自定义配色 | `minisearch`、`@ew-color-picker/*`（按需加载） |

三个主题都放在仓库的 `packages/ew-solid-press-theme/` 下，各自独立发布到 npm。按需安装后把
`theme` 指向包名即可，框架会从项目根开始解析它的 `package.json`。

### 实时预览

同一个组件文档页（Button）分别用四套主题渲染。每张卡片都可以在新窗口打开该构建，完整浏览导航与
搜索。

<div class="ew-theme-gallery">
<figure class="ew-theme-preview"><figcaption><strong>ew-solid-ui</strong><span>基于 ew-solid-ui 的组件库外观</span><a href="/zh/components/button" target="_blank" rel="noopener">新窗口打开 ↗</a></figcaption><iframe src="/zh/components/button" title="ew-solid-ui 主题预览" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>minimal</strong><span>系统字体、单一强调色、不依赖组件库</span><a href="/themes/minimal/zh/components/button" target="_blank" rel="noopener">新窗口打开 ↗</a></figcaption><iframe src="/themes/minimal/zh/components/button" title="极简主题预览" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>default</strong><span>框架内置主题</span><a href="/themes/default/zh/components/button" target="_blank" rel="noopener">新窗口打开 ↗</a></figcaption><iframe src="/themes/default/zh/components/button" title="内置主题预览" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>skins</strong><span>六套配色皮肤，支持自定义取色</span><a href="/themes/skins/zh/components/button" target="_blank" rel="noopener">新窗口打开 ↗</a></figcaption><iframe src="/themes/skins/zh/components/button" title="多配色主题预览" loading="lazy"></iframe></figure>
</div>

::: tip
预览是挂在 `/themes/<名称>/` 下的独立构建，只在完整构建的站点上可用，`ew-solid-press dev`
下打不开。
:::

### ew-solid-ui 主题

官方主题复用 ew-solid-ui 的基础组件（Button、Icon、Anchor、BackTop、Card、Modal 等）与设计令牌：

```bash
pnpm add -D ew-solid-press-theme-ew-solid-ui
```

```ts
export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  themeConfig: { darkTheme: 'ink' },
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
})
```

`darkTheme: 'ink'` 复用组件库的暗色令牌；`ssr.noExternal` 让服务端构建以 SSR 模式编译
ew-solid-ui，而不是使用客户端产物。

### 极简主题

`ew-solid-press-theme-minimal` 除框架本身外不依赖任何包：原生导航、正文与大纲，一份样式表，
自带明暗两套令牌。它同时是自建主题包时的参考实现。

### 多配色主题

`ew-solid-press-theme-skins` 在内置主题的基础上加了配色切换：右上角调色板面板可选六套皮肤，
也能用取色器选背景色与字体色生成自定义配色，选择存在 `localStorage` 里。

```bash
pnpm add -D ew-solid-press-theme-skins
```

```ts
export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-skins',
})
```

内置皮肤：`aurora`（极光，默认）、`ocean`（深海）、`forest`（森野）、`sunset`（落日）、
`sakura`（樱花）、`graphite`（石墨）。每套皮肤是一份 CSS，通过 `html[data-skin='<id>']` 覆盖
`--ew-doc-*` / `--ew-brand-*` 令牌；取色器只在打开面板时按需加载。

```bash
pnpm add -D ew-solid-press-theme-minimal
```

```ts
export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-minimal',
})
```

## 自定义主题

主题就是一组组件，把 `theme` 指向入口文件即可：

```ts
theme: { entry: './theme/index.ts', css: './theme/styles.css' }
```

```ts
// theme/index.ts
export { Layout } from './Layout'
export { DocPage, PageLayout } from './DocPage'
export { ComponentPage } from './ComponentPage'
export { Home } from './Home'
export { NotFound } from './NotFound'
```

| 导出 | 用途 |
| --- | --- |
| `Layout` | 外壳：接收 `toc`、`showSidebar`、`showAside`、`searchOpen` 与搜索回调 |
| `DocPage` / `PageLayout` | Markdown 与 `.tsx` 内容页 |
| `ComponentPage` | 由 `data/*.tsx` 生成的组件页 |
| `Home` | `layout: home` |
| `NotFound` | 未匹配路由 |

路由等能力直接用运行时工具，不要重复实现：

```ts
import { useDocs, withBase, DocContent, PageMeta } from 'ew-solid-press/runtime'
```

::: warning
主题包发布的是 TypeScript 源码，由站点构建负责编译。依赖必须声明在主题包自己的
`dependencies` 里，Vite 会从主题目录解析它们。
:::