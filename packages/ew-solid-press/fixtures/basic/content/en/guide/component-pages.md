---
title: Component pages
description: Data-driven component documentation in ew-solid-press
---

Component pages describe a component once and let the theme render the preview, source and props
table. They are handy for component libraries such as ew-solid-ui.

## Data file

Create `data/<name>.tsx` and default-export an array of entries:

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

## Entry fields

| Field | Description |
| --- | --- |
| `id` | Route id; the page is generated at `routePrefix + id` |
| `group` | Grouping label in the sidebar |
| `name` / `desc` | Localized strings (`{ en, zh }`) or plain strings |
| `badge` | Optional localized badge next to the title |
| `demo` / `code` | Primary preview and its source |
| `demos` | Extra demos, each with `title`, `desc`, `since`, `demo`, `code` |
| `props` | Rows for the props table (`name`, `type`, `default`, `desc`) |
| `more` | `{ href, label }` link rendered at the bottom |

## Routing and sidebar

- Every `id` becomes `<routePrefix><id>`, in every locale.
- `themeConfig.sidebar['/components/'] = 'auto'` groups the generated pages automatically.
- `componentDocs.propsTable` toggles the API table, `versionBadge` toggles the `since` badge.

::: tip
This site's [Button page](/components/button) is a live example of this mode: the preview, source and
API table all come from `data/basic.tsx`.
:::

## Demos and SSR

Demos run in the browser only, so the preview shows a loading placeholder in the prerendered HTML and
hydrates on the client. If a demo touches `window`, wrap it with `ClientOnly` from
`ew-solid-press/runtime`.

When the component library ships render-mode-specific output (like the `"ssr"` condition in
ew-solid-ui), add it to `ssr.noExternal` and `ssr.conditions` so the server build resolves correctly.