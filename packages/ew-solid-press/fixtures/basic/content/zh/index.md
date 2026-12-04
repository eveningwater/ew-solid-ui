---
layout: home
title: ew-solid-press
hero:
  name: ew-solid-press
  text: 面向 Solid.js 的静态文档框架
  tagline: Markdown 内容 · 预渲染页面 · 本地搜索 · 官方 ew-solid-ui 主题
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

## 概览

`ew-solid-press` 是面向 Solid.js 的静态文档框架，思路与 VitePress 一致：把 Markdown 变成一个
完全预渲染的文档站，自身不引入任何运行时。逐页输出 HTML、按目录生成路由、多语言目录、
自动生成侧边栏与页内大纲、上一页/下一页，以及内置的本地搜索索引（MiniSearch）——按小节匹配
并直达锚点。主题可替换，其中的组件文档布局支持 API 表格、示例与源码链接，UI 库作者不必
再单独维护一套文档站栈。官方开箱提供 ew-solid-ui 主题（`ew-solid-press-theme-ew-solid-ui`），
基于 ew-solid-ui 的组件与设计令牌。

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

## 案例

用 `ew-solid-press` 构建的文档站——包括从 VitePress 迁移过来的 ew-color-picker 文档——都收录在
[案例页](/zh/guide/showcase)。[提交你的站点](https://github.com/eveningwater/ew-solid-ui/issues/new?template=use-case-press.yml)，
随下一次部署上线。