# Changelog

All notable changes to this project are documented in this file. Versions follow
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.0.6] - 2026-12-02

### Added

- `List` virtual scrolling: `virtual={{ height, itemHeight, overscan }}` renders only the visible
  window, with `padding` on the `ul` standing in for the full height. Conflicts with `children`,
  `grid` and `pagination` are reported once in development and ignored
- Headless `createVirtualizer` (`ew-solid-ui/headless`): `count` / `itemHeight` / `container` /
  `overscan` → `range()`, `offset()`, `totalSize()` and `scrollToIndex()`. Fixed heights are O(1);
  a function `itemHeight(index)` switches to prefix sums with binary search for variable rows
- `DataTable` sorting: `columns[].sorter` (`true` compares `field`, or pass a comparator) plus the
  controlled `sortKey` / `sortOrder` / `onSortChange` trio; clicking a header cycles
  ascending → descending → none, and `ProTable` inherits it
- `DataTable` tree rows: `childrenField` renders an indent + expand column, with
  `defaultExpandedKeys` / `expandedKeys` / `onExpand`; sorting only reorders siblings
- `DataTable` editable rows: `editable` + `columns[].renderEditor(draft, { setValue, setDraft, save, cancel })`,
  with `onSave` receiving the merged row
- `DataTable` virtual scrolling: `virtual={{ height, rowHeight }}` shares the same headless kernel
- `Select` search and state copy: `filterable`, `remote`, `onSearch`, `searchDelay`,
  `searchPosition`, `emptyText`, `noMatchText`, `loading`, `loadingText`; new locale keys
  `select.empty` / `select.noMatch` / `select.loading`
- Server-side rendering for `Button`, `Checkbox`, `Select`, `InputField` and `NumberInput`: they call
  the upstream `renderStatic` with `prefix: 'ewcp-'`, so the first HTML response already contains
  the button text, options and inputs. `DatePicker`, `Sender`, `Conversations` and `Pagination`
  inherit this through the controls they compose
- `src/utils/prefix.ts`: `UI_PREFIX` (`'ewcp-'`) and `withStaticPrefix(options)` keep runtime and
  static markup on the same class prefix
- SSR smoke suite: `vitest.ssr.config.ts` + `src/ssr/smoke.spec.tsx` (`pnpm test:ssr`), wired into
  the release workflow
- `scripts/check-peers.mjs` (`pnpm check:peers`): fails the release when an extension package still
  uses a `workspace:` peer range or a range that excludes the current core version

### Changed

- `cn`, `clamp` and the internal logger now re-export `@ew-color-picker/utils` (`classnames`,
  `clamp`, `createConsoleLogger`) instead of keeping local copies; `devWarn` relies on the upstream
  `isDev()` check, so production builds are silent
- Extension packages declare `ew-solid-ui` / `ew-solid-pro` as `>=0.0.4 <0.1.0` instead of
  `workspace:*`
- Docs landing header no longer wraps: nav items are `nowrap`, the search box absorbs the remaining
  space, and the CTA / version badge / search drop out at 1100px / 960px

### Fixed

- SSR markup is cleared from the host node right before the vendor instance mounts, so the static
  button, checkbox, select or input never shows up twice after hydration

### Upgraded

- `ew-color-picker` and all `@ew-color-picker/*` packages upgraded to `2.0.24` (SSR-friendly
  `renderStatic`, working `createConsoleLogger` `dev` flag, exported `classnames` and `clamp`)

### Docs

- Added virtual scrolling examples for `List` and `DataTable`
- Added sorting, tree-row and editable-row sections to the `DataTable` page, plus their props
- Added search, empty-state and loading demos to the `Select` page
- Rewrote the SSR chapter: which components degrade on the server, why `ColorPicker` /
  `SliderCaptcha` / the players are intentionally left out, and how hydration avoids duplicates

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
