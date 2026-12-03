---
title: Theming
description: Built-in theme, the ew-solid-ui theme package and custom themes
---

## Built-in theme

The default theme ships with the package and has no runtime dependencies beyond Solid.js:

```ts
export default defineDocsConfig({
  title: 'My docs',
  theme: 'default',
})
```

`themeConfig` controls the shell: `logo`, `nav`, `sidebar`, `outline`, `search`, `footer`,
`socialLinks` and `darkTheme`. Layout styles use tokens (`--ew-doc-*`), so overriding them is a matter
of setting CSS variables.

## ew-solid-ui theme

The official theme reuses ew-solid-ui components (Button, Icon, Anchor, BackTop, Card, Modal…) and
design tokens:

```bash
pnpm add -D ew-solid-press-theme-ew-solid-ui
```

```ts
export default defineDocsConfig({
  title: 'My docs',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  themeConfig: { darkTheme: 'ink' },
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
})
```

`darkTheme: 'ink'` reuses the library's dark tokens; `ssr.noExternal` makes the server build compile
ew-solid-ui in SSR mode instead of consuming the client artifact.

## Custom theme

A theme is a set of components. Point `theme` at an entry file:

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

| Export | Used for |
| --- | --- |
| `Layout` | Shell: receives `toc`, `showSidebar`, `showAside`, `searchOpen` and search callbacks |
| `DocPage` / `PageLayout` | Markdown and `.tsx` content pages |
| `ComponentPage` | Pages generated from `data/*.tsx` |
| `Home` | `layout: home` |
| `NotFound` | Unmatched routes |

Use the runtime helpers instead of re-implementing routing:

```ts
import { useDocs, withBase, DocContent, PageMeta } from 'ew-solid-press/runtime'
```

::: warning
Theme packages publish TypeScript source and are compiled by the site build, so keep dependencies
declared in the theme package — Vite resolves them from the theme directory.
:::