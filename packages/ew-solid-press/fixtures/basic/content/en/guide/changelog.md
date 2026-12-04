---
title: Changelog
description: Release notes and versioning for ew-solid-press.
---

## Versioning

`ew-solid-press` follows semantic versioning while the API settles on `0.0.x`: a patch release can
still contain breaking changes, and the theme package is versioned separately from the framework.
Pre-releases go to the `beta` dist-tag, so `latest` always points at the newest stable build.

```bash
pnpm add -D ew-solid-press            # latest stable
pnpm add -D ew-solid-press@beta       # newest pre-release
pnpm add -D ew-solid-press@0.0.4 ew-solid-press-theme-ew-solid-ui@0.0.6  # pin both
```

## Following releases

- Every release is a git tag: `ew-solid-press-vX.Y.Z` for the framework,
  `ew-solid-press-theme-vX.Y.Z` for the ew-solid-ui theme
- `CHANGELOG.md` / `CHANGELOG.zh-CN.md` in the repository are the source of truth, updated in the
  same commit as the change
- `npm view ew-solid-press versions --json` lists every published build
- Breaking changes are called out under "Changed" in the changelog, so read that section before
  upgrading across a minor `0.0.x` bump

## 0.0.4 — 2026-12-04

- Search indexes `h2`–`h4` sections: results show a "page > section" breadcrumb, carry an `#anchor`
  and scroll to the matching heading
- Search matches body text and shows a hit snippet; tokenization uses `Intl.Segmenter`, so CJK
  queries match by word instead of titles only
- Repeated headings get unique anchors (`fixes` / `fixes-1`) and search entries dedupe ids, so
  MiniSearch no longer fails to initialize
- `createContentPlugin` rewrites in-site links in Markdown and HTML to base-prefixed absolute paths,
  strips `.md` and normalizes `/index`
- `ew-solid-press preview` serves deep links from their `path/index.html` instead of falling back to
  the home page
- `ew-solid-press dev` serves a generated HTML shell and pre-bundles theme dependencies, fixing the
  blank page and 404s when the theme is installed from source
- The CLI and the scaffolded project declare Node.js `^20.19.0 || >=22.12.0`, and declaration files
  ship behind `types` export conditions

## 0.0.3 — 2026-12-03

- `socialLinks` render in the top nav actions instead of the footer, clear of the back-to-top button
- Projects scaffolded with `init --theme ew-solid-ui` install the theme package directly
- The standalone release pipeline accepts theme tags, so `ew-solid-press` and its theme can ship
  independently of the component library

## 0.0.2 — 2026-12-03

- The framework can be released on its own, without bumping the component library
- Node.js `^20.19.0 || >=22.12.0` is declared and checked by the CLI before Vite loads

## 0.0.1 — 2026-12-03

- First release: Markdown content, per-route prerendering, i18n locales, component-docs pages, local
  search and two themes (`default` and `ew-solid-ui`)