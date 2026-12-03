---
title: Getting started
description: Install ew-solid-press and build your first static documentation site
---

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (matches Vite 7/8; older versions miss `node:util` `styleText`)
- `solid-js@^1.9`
- Vite 6, 7 or 8 (peer dependency)

## Install

```bash
pnpm add -D ew-solid-press solid-js vite
```

## Scaffold a site

```bash
pnpm dlx ew-solid-press init my-docs --theme ew-solid-ui
cd my-docs
pnpm install
pnpm dev
```

`init` writes a minimal site:

```text
my-docs/
├─ content/en/index.md
├─ content/en/guide/getting-started.md
├─ ew-solid-press.config.ts
└─ package.json
```

::: tip
The config file must be named `ew-solid-press.config.ts` (`.mts`, `.js`, `.mjs`, `.cts` and `.cjs`
are also picked up). Use `--config` to point at a different file.
:::

## Commands

```bash
ew-solid-press dev      # start the dev server with HMR
ew-solid-press build    # prerender every route
ew-solid-press preview  # preview the build output
```

All commands accept `--root <dir>`, `--config <file>` and `--port <port>`.

## Manual setup

If you prefer to wire it up yourself:

1. Create `ew-solid-press.config.ts` with at least a `title`.
2. Add `content/en/index.md` (the default locale directory is `en`).
3. Add scripts: `"dev": "ew-solid-press dev"`, `"build": "ew-solid-press build"`,
   `"preview": "ew-solid-press preview"`.

## Build output

`build` writes to `dist/` by default:

```text
dist/
├─ index.html
├─ guide/getting-started/index.html
├─ 404.html
├─ search-index.json
└─ sitemap.xml
```

Each route is a real HTML file with a prerendered body and a hydration script, so deep links work
without a server rewrite. Set `siteUrl` if you want canonical URLs and a sitemap.