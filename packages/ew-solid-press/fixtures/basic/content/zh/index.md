---
layout: home
title: ew-solid-press
hero:
  name: ew-solid-press
  text: 面向 Solid.js 的静态文档框架
  tagline: Markdown 内容 · 预渲染页面 · 本地搜索
  actions:
    - text: 快速开始
      link: /zh/guide/getting-started
      theme: primary
    - text: 配置参考
      link: /zh/guide/configuration
      theme: secondary
features:
  - title: Markdown 优先
    details: 页面就是带 frontmatter 的 Markdown，用一个标签即可嵌入可交互的 Solid 组件。
  - title: 默认静态
    details: 每条路由都预渲染成独立的 HTML 文件，再在客户端 hydrate。
  - title: 组件文档
    details: 在一个数据文件里描述属性与示例，自动生成完整的组件文档页。
  - title: 可换主题
    details: 使用内置主题、安装 ew-solid-ui 主题包，或提供自己的主题入口。
---

## 为什么再做一套文档框架

`ew-solid-press` 是 ew-solid-ui 文档站背后的框架，写作模型保持简单：

- 带 frontmatter 的 Markdown 文件，不强制使用 MDX
- `<Demo>` 从 `demos/` 目录嵌入可交互的 Solid 组件
- 构建期生成搜索索引（MiniSearch），搜索不需要服务端
- 按语言目录组织内容，自动处理语言切换与 `<html lang>`
- 内置 base 路径、canonical、sitemap 与自定义 head 标签支持

## 快速看一眼

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  srcDir: 'content',
  themeConfig: {
    nav: [{ text: '指南', link: '/zh/guide/getting-started' }],
  },
})
```

::: tip
继续阅读[快速开始](/zh/guide/getting-started)，安装 CLI 并构建第一个站点。
:::