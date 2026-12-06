---
title: 配置参考
description: ew-solid-press 配置文件字段说明
---

配置文件默认导出 `defineDocsConfig` 的结果：

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  description: '使用 ew-solid-press 构建的文档',
  srcDir: 'content',
  outDir: 'dist',
})
```

## 站点

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | —（必填） | 站点标题，用于页头与页面标题 |
| `description` | `string` | `''` | 默认 meta description |
| `base` | `string` | `'/'` | 部署基础路径，会规范为以 `/` 结尾 |
| `siteUrl` | `string` | `''` | 站点绝对地址，开启 canonical 与 `sitemap.xml` |
| `srcDir` | `string` | `'content'` | 内容根目录，相对于配置文件 |
| `outDir` | `string` | `'dist'` | 构建输出目录，相对于配置文件 |
| `cleanUrls` | `boolean` | `true` | 输出 `route/index.html` 而非 `route.html` |

## 多语言

```ts
locales: {
  root: { label: 'English', lang: 'en', dir: 'en' },
  zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
}
```

第一个语言挂载在 `/`，后续语言默认在 `/<key>/`（可用 `base` 覆盖）。`dir` 相对于 `srcDir`，
`lang` 会成为 `<html lang>` 的值；语言切换会把当前页面映射到目标语言的同一路径。

每个语言还可以声明自己的 `themeConfig`，其中出现的字段会覆盖顶层 `themeConfig`
（`nav`、`sidebar`、`footer` 为整体替换而非合并），从而实现本地化导航：

```ts
locales: {
  root: { label: 'English', lang: 'en', dir: 'en' },
  zh: {
    label: '简体中文',
    lang: 'zh-CN',
    dir: 'zh',
    base: '/zh/',
    themeConfig: {
      nav: [{ text: '指南', link: '/guide/getting-started' }],
      sidebar: {
        '/guide/': [
          { text: '指南', items: [{ text: '快速开始', link: '/guide/getting-started' }] },
        ],
      },
    },
  },
}
```

`nav`、`sidebar` 与首页按钮里的站内链接会按当前语言解析：在中文页面里
`/guide/getting-started` 会指向 `/zh/guide/getting-started`，已经带语言前缀的链接保持原样。

## 主题

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `theme` | `'default' \| string \| { entry, css }` | 内置主题、主题包名或显式入口 |
| `themeConfig` | `object` | 导航、侧栏、大纲、搜索、页脚、社交链接、logo |
| `themeConfig.darkTheme` | `string` | 暗色模式下的 `data-theme` 值，如 ew-solid-ui 主题用 `ink` |
| `themeConfig.imagePreview` | `boolean \| object` | 正文图片点击预览，默认开启；传 `false` 关闭，或传选项对象 |

主题契约见[主题](/zh/guide/theming)。

`themeConfig.footer.links` 会在页脚追加友情链接，条目形如 `{ text, link }`，在新标签页打开：

```ts
themeConfig: {
  footer: {
    message: 'MIT 许可',
    links: [
      { text: 'ew-solid-ui', link: 'https://eveningwater.github.io/ew-solid-ui/' },
      { text: 'ew-color-picker', link: 'https://eveningwater.github.io/ew-color-picker/' },
    ],
  },
}
```

`themeConfig.socialLinks` 在顶部导航右侧渲染社交图标（`github` / `x` / `discord`），
与 VitePress 的位置一致：

```ts
themeConfig: {
  socialLinks: [{ icon: 'github', link: 'https://github.com/eveningwater/ew-solid-ui' }],
}
```

### 图片预览

`ew-solid-ui` 主题默认接管 Markdown 正文里的图片：点击后用 `ew-viewer` 打开大图，同页图片可以
左右切换。传 `false` 关闭，或传选项对象调整画廊、工具栏与缩放：

```ts
themeConfig: {
  imagePreview: {
    previewMode: 'img', // 'img' 按图片展示，'bg' 作为背景铺满
    gallery: true,      // 同页图片左右切换
    toolbar: true,      // 缩放 / 旋转工具栏
    wheelZoom: true,    // 滚轮缩放
    closeOnMask: true,  // 点击遮罩关闭
    zIndex: 2000,
    minScale: 0.5,
    maxScale: 4,
  },
}
```

示例块（`demo`）与链接里的图片不会被接管，避免和示例交互、跳转冲突。

## Markdown

```ts
markdown: {
  theme: { light: 'github-light', dark: 'github-dark' },
  containers: ['tip', 'warning', 'danger', 'details'],
  lineNumbers: false,
}
```

## 组件文档

```ts
componentDocs: {
  dataDir: 'data',
  demosDir: 'demos',
  routePrefix: '/components/',
  propsTable: true,
  versionBadge: true,
}
```

详见[组件文档页](/zh/guide/component-pages)。

## SSR 与 Vite

```ts
ssr: {
  // 需要进入服务端打包的依赖，例如带 "ssr" 导出条件的组件库
  noExternal: ['ew-solid-ui'],
  conditions: ['ssr'],
},
vite: {
  // 额外 Vite 配置，会同时合并进客户端与服务端构建
},
```

::: warning
只有提供渲染模式相关产物的包才需要放进 `ssr.noExternal`，普通依赖保持 external 即可。
:::

## 其他选项

| 字段 | 说明 |
| --- | --- |
| `head` | 追加到 `<head>` 的原始标签 |
| `extraHtml` | 原样复制到输出目录的额外 HTML 文件 |
| `redirects` | 旧 hash 路由到新路径的映射，如 `{ '#/en/button': '/components/button' }` |
| `vite` | 站点构建的额外 Vite 配置 |