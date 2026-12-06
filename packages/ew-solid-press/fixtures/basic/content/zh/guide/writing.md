---
title: 编写内容
description: Markdown 语法、frontmatter、容器、示例与搜索
---

页面放在 `content/<locale.dir>/` 下，文件路径就是路由：

```text
content/en/index.md                  -> /
content/en/guide/getting-started.md  -> /guide/getting-started
content/en/guide/setup.tsx           -> /guide/setup（layout: page）
```

## Frontmatter

```md
---
title: 快速开始
description: 安装并运行第一个站点
layout: doc
---
```

| 字段 | 说明 |
| --- | --- |
| `title` | 侧栏名称与页面标题，缺省时取第一个标题 |
| `description` | 当前页面的 meta description |
| `layout` | `doc`（默认）、`home` 或 `page` |

`content/` 下的 `.tsx` 文件默认是 `layout: page`，可以直接导出 Solid 组件；Markdown 使用
`layout: doc`。

## 首页布局

`layout: home` 会读取 frontmatter 中的 `hero` 与 `features` 渲染主题首页，Markdown 正文渲染在
它们下面。

```yaml
layout: home
hero:
  name: ew-solid-press
  text: 面向 Solid.js 的静态文档框架
  actions:
    - text: 快速开始
      link: /zh/guide/getting-started
      theme: primary
features:
  - title: Markdown 优先
    details: 每个特性一句话。
```

## 容器

```md
::: tip
补充说明。
:::

::: warning
需要注意的地方。
:::

::: danger
破坏性变更。
:::

::: details
折叠内容。
:::
```

容器名称来自 `markdown.containers`。

容器标题会渲染成真实 DOM，`details` 直接输出原生折叠结构：

::: tip 带标题的提示
标题来自容器参数，不再依赖 `data-title`。
:::

::: details 点击展开
这里是折叠内容，使用原生 `<details>` / `<summary>`。
:::

## 公式

开启 `markdown.math` 后支持 KaTeX，行内公式 $E = mc^2$，块级公式：

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

## 代码块

围栏代码块在构建期用 Shiki 高亮，支持明暗双主题，不向客户端发送高亮器。

````md
```ts
export const answer = 42
```
````

## 可交互示例

把组件放进 `demos/`，用一个标签嵌入：

```md
<Demo name="button/basic" title="基础按钮" />
```

`name` 是 `demos/` 下的路径（不含扩展名）。`title`、`desc`、`since` 可选，渲染在预览上方，
并可同时展示源码。

## 链接、base 与搜索

- 站内链接写站点路径（`/zh/guide/configuration`），不要写绝对地址；框架会自动拼上 `base`。
- 其他语言页面记得带上语言前缀（英文是 `/guide/configuration`）。
- `search-index.json` 在构建期生成，页头搜索使用它，结果数由
  `themeConfig.search.maxResults` 控制（默认 12）。
- 右侧大纲来自 `##` / `###` 标题，可用 `themeConfig.outline`
  （`{ level: [2, 3], label: '本页目录' }`）调整。