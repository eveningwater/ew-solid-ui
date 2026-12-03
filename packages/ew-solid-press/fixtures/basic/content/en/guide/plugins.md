---
title: Plugins
description: Extend ew-solid-press with documentation plugins
---

`plugins` accepts `DocsPlugin` objects. Hooks run in `enforce` order: `pre` → default → `post`;
plugins with the same `enforce` keep declaration order.

```ts
import { defineDocsConfig, type DocsPlugin } from 'ew-solid-press'

const generator: DocsPlugin = {
  name: 'generator',
  transformHtml: html =>
    html.replace('</head>', '<meta name="generator" content="ew-solid-press"></head>'),
}

export default defineDocsConfig({
  title: 'My docs',
  plugins: [generator],
})
```

## Hooks

| Hook | When | Use it for |
| --- | --- | --- |
| `configResolved(config)` | after the config is resolved, before builds | read final options, validate setup |
| `markdownIt(md)` | when the Markdown instance is created | markdown-it plugins, custom syntax, renderer rules |
| `transformHtml(html, { path })` | after a page HTML is generated | meta tags, scripts, analytics |
| `extendRoutes(routes)` | before prerendering and in the client route module | add or filter pages |
| `buildStart()` | before the client build | prepare files |
| `buildEnd({ outDir, routes })` | after all pages are written | RSS, extra sitemap entries, copying artifacts |

## Custom Markdown syntax

`markdownIt` runs after the built-in container and heading rules, so plugins can add or override
rules:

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

## Extra routes

`extendRoutes` receives the scanned routes and returns the list used for prerendering and client
routing. Additional routes must point at a real module:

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
Keep `extendRoutes` pure: it can run once for the build and once when the client route module is
generated.
:::

## Docs plugins vs Vite plugins

Use `vite.plugins` for module transforms, aliases and dev middleware. Use a docs plugin when you need
the Markdown pipeline, the route list or the final HTML. Both can be combined in one project.