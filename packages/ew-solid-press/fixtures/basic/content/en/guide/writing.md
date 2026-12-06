---
title: Writing content
description: Markdown syntax, frontmatter, containers, demos and search in ew-solid-press
---

Pages live under `content/<locale.dir>/` and use the file path as the route:

```text
content/en/index.md                  -> /
content/en/guide/getting-started.md  -> /guide/getting-started
content/en/guide/setup.tsx           -> /guide/setup (layout: page)
```

## Frontmatter

```md
---
title: Getting started
description: Install and run your first site
layout: doc
---
```

| Field | Description |
| --- | --- |
| `title` | Sidebar label and page title; falls back to the first heading |
| `description` | Meta description for this page |
| `layout` | `doc` (default), `home` or `page` |

A `.tsx` file under `content/` defaults to `layout: page`, so it can export a Solid component
directly. Markdown uses `layout: doc`.

## Home layout

`layout: home` reads `hero` and `features` from the frontmatter and renders the theme's home page;
the Markdown body is rendered below them.

```yaml
layout: home
hero:
  name: ew-solid-press
  text: Static documentation for Solid.js
  actions:
    - text: Get started
      link: /guide/getting-started
      theme: primary
features:
  - title: Markdown first
    details: One sentence per feature.
```

## Containers

```md
::: tip
Helpful note.
:::

::: warning
Something to watch out for.
:::

::: danger
Breaking change.
:::

::: details
Collapsed content.
:::
```

Container names come from `markdown.containers`.

Titles render as real DOM, and `details` outputs a native collapsible element:

::: tip Titled tip
The title comes from the container argument and no longer relies on `data-title`.
:::

::: details Click to expand
Collapsed content rendered with native `<details>` / `<summary>`.
:::

## Math

With `markdown.math` enabled, KaTeX handles inline math such as $E = mc^2$ and blocks:

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

## Code blocks

Fenced blocks are highlighted at build time with Shiki and support light/dark themes; no client-side
highlighter is shipped.

````md
```ts
export const answer = 42
```
````

## Live demos

Place a component in `demos/` and embed it with one tag:

```md
<Demo name="button/basic" title="Basic button" />
```

`name` is the path under `demos/` without the extension. `title`, `desc` and `since` are optional and
render above the preview; the source can be shown alongside it.

## Links, base and search

- Write internal links as site paths (`/guide/configuration`), not absolute URLs; the framework
  prefixes `base` automatically.
- Use the locale prefix for translated pages (`/zh/guide/configuration`).
- `search-index.json` is generated at build time; the header search uses it, capped by
  `themeConfig.search.maxResults` (default 12).
- The right outline comes from `##` / `###` headings and can be tuned with
  `themeConfig.outline` (`{ level: [2, 3], label: 'On this page' }`).