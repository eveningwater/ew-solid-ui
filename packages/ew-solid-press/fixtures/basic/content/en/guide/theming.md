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
| `ew-solid-press-theme-skins` | Six color skins plus a picker-driven custom palette | `minisearch`, `@ew-color-picker/*` (lazy) |

All three live under `packages/ew-solid-press-theme/` in the repository, each shipped as its own npm
package. Install the one you want and point `theme` at its package name — the framework resolves its
`package.json` from your project root.

### Live preview

The same component page (Button) rendered with all four themes. Every card links to that build in
a new tab, so you can click through the full navigation and search.

<div class="ew-theme-gallery">
<figure class="ew-theme-preview"><figcaption><strong>ew-solid-ui</strong><span>Component-library chrome built on ew-solid-ui</span><a href="/components/button" target="_blank" rel="noopener">Open in new tab ↗</a></figcaption><iframe src="/components/button" title="ew-solid-ui theme preview" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>minimal</strong><span>System fonts, one accent color, no UI library</span><a href="/themes/minimal/components/button" target="_blank" rel="noopener">Open in new tab ↗</a></figcaption><iframe src="/themes/minimal/components/button" title="minimal theme preview" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>default</strong><span>The built-in theme shipped with the framework</span><a href="/themes/default/components/button" target="_blank" rel="noopener">Open in new tab ↗</a></figcaption><iframe src="/themes/default/components/button" title="default theme preview" loading="lazy"></iframe></figure>
<figure class="ew-theme-preview"><figcaption><strong>skins</strong><span>Six color skins with a custom palette picker</span><a href="/themes/skins/components/button" target="_blank" rel="noopener">Open in new tab ↗</a></figcaption><iframe src="/themes/skins/components/button" title="skins theme preview" loading="lazy"></iframe></figure>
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

### skins theme

`ew-solid-press-theme-skins` keeps the theme-default shell and adds a palette switcher: the palette
panel in the header offers six skins, and the color picker can generate a custom palette from a
background and a text color. The choice is persisted in `localStorage`.

```bash
pnpm add -D ew-solid-press-theme-skins
```

```ts
export default defineDocsConfig({
  title: 'My docs',
  theme: 'ew-solid-press-theme-skins',
})
```

Built-in skins: `aurora` (default), `ocean`, `forest`, `sunset`, `sakura`, `graphite`. Each skin is a
CSS file overriding the `--ew-doc-*` / `--ew-brand-*` tokens through `html[data-skin='<id>']`; the
color picker is only loaded when the panel opens.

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