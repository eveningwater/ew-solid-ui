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

## Official themes

| Package | Look | Runtime dependencies |
| --- | --- | --- |
| `ew-solid-press-theme-ew-solid-ui` | Component-library chrome built on ew-solid-ui | `ew-solid-ui`, `minisearch` |
| `ew-solid-press-theme-minimal` | System fonts, one accent color, native elements | `minisearch` |

Both live under `packages/ew-solid-press-theme/` in the repository, each shipped as its own npm
package. Install the one you want and point `theme` at its package name — the framework resolves its
`package.json` from your project root.

### Live preview

The same content rendered with all three themes. Click a title to open that build in a new tab.

<div class="ew-theme-gallery">
<figure class="ew-theme-preview"><figcaption><span>ew-solid-ui</span><a href="/">open</a></figcaption><iframe src="/" title="ew-solid-ui theme preview" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><span>minimal</span><a href="/themes/minimal/">open</a></figcaption><iframe src="/themes/minimal/" title="minimal theme preview" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><span>default</span><a href="/themes/default/">open</a></figcaption><iframe src="/themes/default/" title="default theme preview" loading="lazy"></iframe></figure>
</div>

::: tip
Previews are standalone builds mounted under `/themes/<name>/`, so they are only available on a
built site — not in `ew-solid-press dev`.
:::

### ew-solid-ui theme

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

### minimal theme

`ew-solid-press-theme-minimal` depends on nothing but the framework: native header, content and
outline, one stylesheet, light and dark tokens. It also doubles as the reference implementation when
you write your own theme package.

```bash
pnpm add -D ew-solid-press-theme-minimal
```

```ts
export default defineDocsConfig({
  title: 'My docs',
  theme: 'ew-solid-press-theme-minimal',
})
```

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