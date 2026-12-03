---
title: 组件文档页
description: ew-solid-press 的数据驱动组件文档
---

组件文档页只需描述一次组件，预览、源码与属性表由主题统一渲染，适合 ew-solid-ui 这类组件库。

## 数据文件

创建 `data/<name>.tsx`，默认导出一个条目数组：

```tsx
import { Button } from 'ew-solid-ui'
import BasicDemo from '../demos/button/basic'

export default [
  {
    id: 'button',
    group: 'basic',
    name: { en: 'Button', zh: '按钮' },
    desc: { en: 'Trigger an action or event.', zh: '触发操作或事件。' },
    demo: BasicDemo,
    code: '<Button variant="primary">Primary</Button>',
    demos: [
      {
        title: { en: 'Variants', zh: '变体' },
        since: '0.0.2',
        demo: () => <Button variant="ghost">Ghost</Button>,
        code: '<Button variant="ghost">Ghost</Button>',
      },
    ],
    props: [
      {
        name: 'variant',
        type: "'default' | 'primary'",
        default: "'default'",
        desc: { en: 'Visual style.', zh: '视觉风格。' },
      },
    ],
  },
]
```

## 条目字段

| 字段 | 说明 |
| --- | --- |
| `id` | 路由 id，页面生成在 `routePrefix + id` |
| `group` | 侧栏中的分组名称 |
| `name` / `desc` | 本地化字符串（`{ en, zh }`）或普通字符串 |
| `badge` | 标题旁的本地化角标 |
| `demo` / `code` | 主示例与对应源码 |
| `demos` | 额外示例，每项含 `title`、`desc`、`since`、`demo`、`code` |
| `props` | 属性表行（`name`、`type`、`default`、`desc`） |
| `more` | 渲染在底部的 `{ href, label }` 链接 |

## 路由与侧栏

- 每个 `id` 在每种语言下都会生成 `<routePrefix><id>`。
- `themeConfig.sidebar['/components/'] = 'auto'` 会按分组自动生成侧栏。
- `componentDocs.propsTable` 控制 API 表，`versionBadge` 控制 `since` 角标。

::: tip
本站的[按钮页面](/zh/components/button)就是该模式的实例：预览、源码与 API 表都来自
`data/basic.tsx`。
:::

## 示例与 SSR

示例只在浏览器运行，因此预渲染 HTML 里是加载占位，客户端再 hydrate。如果示例访问 `window`，
用 `ew-solid-press/runtime` 的 `ClientOnly` 包裹。

当组件库提供渲染模式相关产物（例如 ew-solid-ui 的 `"ssr"` 导出条件）时，把它加入
`ssr.noExternal` 与 `ssr.conditions`，服务端构建才能正确解析。