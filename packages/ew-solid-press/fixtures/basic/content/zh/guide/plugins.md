---
title: 插件
description: 使用文档插件扩展 ew-solid-press
---

`plugins` 接收 `DocsPlugin` 对象。钩子按 `enforce` 顺序执行：`pre` → 默认 → `post`；相同
`enforce` 的插件保持声明顺序。

```ts
import { defineDocsConfig, type DocsPlugin } from 'ew-solid-press'

const generator: DocsPlugin = {
  name: 'generator',
  transformHtml: html =>
    html.replace('</head>', '<meta name="generator" content="ew-solid-press"></head>'),
}

export default defineDocsConfig({
  title: '我的文档',
  plugins: [generator],
})
```

## 钩子

| 钩子 | 时机 | 用途 |
| --- | --- | --- |
| `configResolved(config)` | 配置解析完成、构建开始前 | 读取最终配置、校验设置 |
| `markdownIt(md)` | 创建 Markdown 实例时 | 注册 markdown-it 插件、自定义语法与渲染规则 |
| `transformHtml(html, { path })` | 页面 HTML 生成后 | 注入 meta、脚本、统计代码 |
| `extendRoutes(routes)` | 预渲染前与生成客户端路由时 | 增加或过滤页面 |
| `buildStart()` | 客户端构建开始前 | 准备文件 |
| `buildEnd({ outDir, routes })` | 所有页面写完后 | 生成 RSS、补充 sitemap、复制产物 |

## 自定义 Markdown 语法

`markdownIt` 在内置容器与标题规则之后执行，因此可以添加或覆盖规则：

```ts
const mark: DocsPlugin = {
  name: 'mark',
  markdownIt: md => {
    md.core.ruler.push('mark', state => {
      for (const token of state.tokens) {
        for (const child of token.children ?? []) {
          if (child.type === 'text') child.content = child.content.replace(/==(.+?)==/g, '$1')
        }
      }
    })
  },
}
```

## 额外路由

`extendRoutes` 接收扫描出的路由，返回的数组用于预渲染与客户端路由。新增路由必须指向真实模块：

```ts
const changelog: DocsPlugin = {
  name: 'changelog',
  extendRoutes: routes => [
    ...routes,
    { path: '/changelog', locale: 'root', layout: 'doc', file: '/content/en/changelog.md' },
  ],
}
```

::: tip
请保持 `extendRoutes` 为纯函数：构建时可能调用一次，生成客户端路由模块时还会再调用一次。
:::

## 与 Vite 插件的分工

模块转换、别名、开发中间件用 `vite.plugins`；需要 Markdown 管线、路由列表或最终 HTML 时用文档
插件。两者可以在同一个项目里组合使用。