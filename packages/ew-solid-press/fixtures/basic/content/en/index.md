---
layout: home
title: ew-solid-press
hero:
  name: ew-solid-press
  text: Static documentation for Solid.js
  tagline: Markdown content · prerendered pages · local search
  actions:
    - text: Get started
      link: /guide/getting-started
      theme: primary
    - text: Configuration
      link: /guide/configuration
      theme: secondary
features:
  - title: Markdown first
    details: Pages are plain Markdown with frontmatter; embed live Solid components with a single tag.
  - title: Static by default
    details: Every route is prerendered to its own HTML file, then hydrated on the client.
  - title: Component pages
    details: Describe props and demos in one data file and get a full component page automatically.
  - title: Themeable
    details: Use the built-in theme, install the ew-solid-ui theme, or provide your own theme entry.
---

## Why another docs framework

`ew-solid-press` is the documentation framework behind the ew-solid-ui docs site. It keeps the
authoring model small:

- Markdown files with frontmatter, no MDX requirement
- `<Demo>` embeds a live Solid component from the `demos/` directory
- Build-time search index (MiniSearch), so search works without a server
- Locale directories with automatic language switching and `<html lang>`
- Built-in support for base paths, canonical URLs, sitemap and custom head tags

## Quick look

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: 'My docs',
  srcDir: 'content',
  themeConfig: {
    nav: [{ text: 'Guide', link: '/guide/getting-started' }],
  },
})
```

::: tip
Continue with [Getting started](/guide/getting-started) to install the CLI and build your first site.
:::