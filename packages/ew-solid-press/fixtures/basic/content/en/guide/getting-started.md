---
title: Getting started
description: Install ew-solid-press and build your first static documentation site
---

## Install

```bash
pnpm add -D ew-solid-press
```

## Create a config

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: 'My docs',
  srcDir: 'content',
})
```

::: tip
The config file must be named `ew-solid-press.config.ts`.
:::

## Embed a live demo

<Demo name="button/basic" title="Basic button" since="0.0.2" />

## Build

```bash
pnpm ew-solid-press build
```

Every Markdown file becomes its own HTML page with a prerendered body.