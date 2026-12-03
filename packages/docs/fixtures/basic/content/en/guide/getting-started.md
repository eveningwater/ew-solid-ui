---
title: Getting started
description: Install ew-solid-docs and build your first static documentation site
---

## Install

```bash
pnpm add -D ew-solid-docs
```

## Create a config

```ts
import { defineDocsConfig } from 'ew-solid-docs'

export default defineDocsConfig({
  title: 'My docs',
  srcDir: 'content',
})
```

::: tip
The config file must be named `ew-solid-docs.config.ts`.
:::

## Embed a live demo

<Demo name="button/basic" title="Basic button" since="0.0.2" />

## Build

```bash
pnpm ew-docs build
```

Every Markdown file becomes its own HTML page with a prerendered body.