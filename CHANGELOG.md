# Changelog

All notable changes to this project are documented in this file. Versions follow
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.0.5] - 2026-12-01

### Added

- 43 new bundled icons, 123 in total (120 24×24 line icons + 3 brand marks):
  - Analytics: `dashboard`, `chart-pie`, `trending-up`, `trending-down`, `activity`, `table`
  - Organization: `users`, `user-plus`, `building`, `briefcase`, `log-in`, `log-out`, `key`
  - Commerce: `credit-card`, `wallet`, `money`, `shopping-cart`, `package`, `truck`, `receipt`, `gift`
  - Devices: `phone`, `mobile`, `printer`, `wifi`, `server`
  - Files: `save`, `share`, `undo`, `redo`, `history`, `archive`, `inbox`, `clipboard`, `qr-code`
  - Media & misc: `play`, `pause`, `volume-x`, `help`, `dots-vertical`
  - Brand marks (filled): `github`, `gitee`, `gitcode`
- The docs icon wall tags icons added in 0.0.5 with a `0.0.5` version badge
- `Markdown` component: `marked` only tokenizes the source and Solid renders the nodes, so every node
  renderer (`image`, `code`, `link`, `heading`…) can be replaced — images can use `EWImage` previews and
  code blocks `CodeBlock` highlighting
- Changelog: `CHANGELOG.md`, `CHANGELOG.zh-CN.md` and a Changelog page on the docs site

### Changed

- `Collapse`, `Menu`, `Dropdown`, `Tabs`, `Tree` and `Carousel` now reuse `Button` for row items and
  icon buttons instead of raw `<button>`; existing hover / focus-visible / disabled behavior is unchanged
- `Button` forwards `id`, `tabindex`, `aria-controls` and `onKeyDown`, enabling roving tabindex and
  arrow-key navigation inside composite widgets

### Fixed

- Upgraded `ew-auto-image` and `ew-viewer` to `0.0.2`: `AutoImage` no longer paints a dark mask over the
  image on hover — it pans the long image inside the crop frame instead and keeps the bottom progress hint.
  The temporary `direction` / `zoom` props were dropped to follow upstream

### Upgraded

- `ew-auto-image` and `ew-viewer` upgraded to `0.0.2`
- `ew-color-picker` and all `@ew-color-picker/*` packages upgraded to `2.0.23`

### Docs

- Component count is now a single source of truth: 84 core components (= directories under
  `src/components` = rows in the README component tables). The gallery page reports 97 component pages
  separately, since it also lists the pro / bits / charts packages and the date-range variants
- Rewrote both READMEs: table of contents, packages table, requirements, and an icon section grouped
  by purpose with version marks
- Filled the missing ProComponents / JSON Schema Form / Icons chapters in the Chinese README and fixed
  outdated statements
- Added the MIT `LICENSE`

## [0.0.4] - 2026-11-30

### Added

- `SliderCaptcha` slider captcha component
- `SharePoster` share poster component

### Docs

- Component overview page regrouped by category (the count itself was unified in 0.0.5: 84 core components)
- Added an entry for the online admin demo

## [0.0.3] - 2026-11-30

### Added

- New `ew-solid-ui-admin` package: `AdminLayout`, `createAuth` sign-in state, CRUD / form / detail /
  exception pages and a router adapter
- Playground embeds an online editor (`ew-iframe-editor`) and injects the matching Solid TypeScript
  code when switching samples

### Docs

- Updated the online examples URL
- Added admin and CLI guide entries

## [0.0.2] - 2026-11-30

### Changed

- `@ew-color-picker/*` dependencies aligned to `2.0.18`
- Editor assets are loaded from npm, with the default CDN on GitHub Pages

## [0.0.1] - 2026-11-30

### Added

- First release: the complete Solid.js component library with components, 5 themes, zh/en copy,
  headless hooks and pure utils

[0.0.5]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/eveningwater/ew-solid-ui/releases
