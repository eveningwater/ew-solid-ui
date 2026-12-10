# Changelog

All notable changes to this project are documented in this file. Versions follow
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.0.12] - 2026-12-10

### Added

- Eight new components: `Canvas` (WebGL / 2D surface with DPR cap, `fps` / `maxPixels` /
  `quality` limits, `onStats`, context-loss recovery, `paused`, `overlay` and `onResize`),
  `LoadingOverlay` (`overlay | inline | bar` variants, determinate / indeterminate progress and an
  `error` state with retry), `ControlPanel` (schema rows, `inline | stacked` layout, popover / drawer
  mode, hotkeys and `storageKey` persistence), `RichTextEditor` and `CodeEditor` (adapter based,
  WangEditor / Monaco factories and the bundled ew-code-editor iframe bridge), `Kbd`, `Scrollbar`
  (draggable custom thumb, track clicks, `always` and `native` modes) and `ThemeSwitcher`
  (`dots | tabs | select`)
- New `glass` theme: a translucent look where cards, popups, inputs, buttons, tabs, layout chrome and
  table headers gain backdrop blur, an inner rim, an outer border and a specular sheen; it ships in
  `styles.css` and standalone as `ew-solid-ui/styles/glass.css`, with an opaque fallback when
  `backdrop-filter` is unavailable or reduced transparency is on
- `ThemeProvider` / `useTheme`: four theme modes (`light` / `dark` / `system` / `custom`) through
  `mode` / `setMode`, with persistence, cross-tab sync and system preference delegated to
  `@ew-color-picker/theme`; `vars` and `isDark` expose the current variables and dark flag, while
  `custom` / `setCustom` take the vendor semantic input (`baseColor` plus `textColor` /
  `background` / `scheme` / `gradient`) and derive the full `--ew-*` set through `deriveTokens`
- New `ew-solid-ui/theme/vendor` sub-path: re-exports `createThemeManager`, `createThemeSwitcher`,
  `createThemePanel` / `createThemeTabs` / `createThemeSelect`, `resolveTheme`, `deriveTokens` and
  the related types, so the vendor switcher forms need no separate install while their UI
  dependencies stay out of the main entry; `useThemeSwitcher` is the Solid adapter
- On-demand styles: `dist/styles/core.css` (reset + tokens + themes), self-contained
  `dist/components/*.css` that now start with `@import`s for the components they depend on (e.g.
  `tabs.css` pulls in `button.css` / `icon.css`), and separately importable
  `dist/styles/vendor/*.css`, so an app can ship tokens plus only the components it uses
- Ten headless capabilities: `createElementSize`, `createAnimationLoop`, `createFullscreen`,
  `createDeviceOrientation`, `useHotkey`, `createWebGLSupport`, `createReducedMotion`,
  `createPerformanceMonitor`, `createIdle` and `createPageVisible`
- Canvas and three helpers: `captureCanvas`, `createAssetProgress` (with `setExpected`),
  `createPointer`, `createDisposeScope`, `bindLoadingManager` and `createGLTFLoader` with optional
  Draco / KTX2 / meshopt and unified disposal; `three` and `highlight.js` stay optional peers
- `Button`: `shape="circle"`, `iconOnly`, `classList`, `contentClass`, a `ref` that points at the
  native `button` / `a` for plain and at the inner button otherwise, plus declared pointer / wheel
  handlers so custom drag controls need no `@ts-nocheck`
- `Switch`: `label`, `aria-label`, `id` and `size="lg"`; `name` / `value` / `required` render a
  hidden checkbox so native forms and `Form` submit the same state
- `Dropdown`: `virtualRef` plus controlled `open` / `onOpenChange`, so any
  `getBoundingClientRect` anchor (such as the pointer on right click) opens the menu without
  binding the default trigger events; `children` becomes optional
- `Statistic`: `as="output"`, `for` and `live`, letting live readouts use the native `<output>`
  semantics while static statistics stay a `div`; `Slider` gains `ariaLabel`, a `for` readout and an
  external `id`
- `Icon`: `paths` for inline custom shapes, `registerIcon` / `unregisterIcon` for runtime names,
  `fillRule` / `clipRule` on `IconShapeStyle`, five new tool glyphs and a `bullet` marker
- Field and layout outlets: `variant="plain"` on `InputField` / `TextareaField`,
  `Typography.Link` `bare`, `Empty` `align`, `List` `grid.column="auto-fit"`,
  `Card` `bare` / `bodyStyle`, `Layout` `bare` plus `ref` on every region, `Tooltip` / `Popover`
  `hostClass` / `hostStyle` / `kbd`, and `target` accepting a selector string on `Affix`,
  `Anchor`, `BackTop`, `Tour` and `ThemeProvider`

### Changed

- `Switch` and `Tabs` now sit on `@ew-color-picker/switch` and `@ew-color-picker/tabs/core`: the
  switch control, native checkbox, `role=switch`, disabled state and sizes come from the vendor
  while loading, `checkedText` / `uncheckedText` and rich labels are rendered into the vendor slots;
  the public props are unchanged (`size` still takes `sm | md`, now plus `lg`, and every
  `--ew-switch-*` variable is kept) but the internal class names moved to `.ewcp-switch*`, so
  consumer overrides on `.ew-switch__track` / `__thumb` / `--checked` / `--disabled` / `--sm` no
  longer apply; tab state, roving tabindex and `aria-*` come from the DOM-free core, ids normalize
  the key, a missing or disabled `activeKey` falls back to the first enabled tab, and clicking the
  active tab no longer fires `onChange`
- Theme customisation is now semantic: `ThemeSwitcher` offers the four modes plus accent / text /
  base pickers instead of four raw `--ew-*` variables, and `ThemeProvider` derives shadow, glass and
  semantic tokens from the vendor baseline presets when a gradient background is used
- Upgraded `@ew-color-picker/*` to `2.0.30` and regenerated the vendored styles (compare rows and a
  contrast badge in the picker); `useStorage` / `ThemeProvider` now import from
  `@ew-color-picker/utils/solid`, so `ew-responsive-store` is no longer a direct dependency
- `CodeBlock` ships a built-in lightweight synchronous highlighter (`id: 'ew'`) covering
  ts / tsx / js / jsx / css / html / json / bash / md and auto-detection, so the main entry no longer
  depends on highlight.js; the `highlighter` prop and `CodeHighlighter` contract are unchanged, and
  `highlightJsHighlighter` / `registerCodeLanguages` moved to
  `ew-solid-ui/components/code-block/hljs`
- Default copy for `Canvas`, `LoadingOverlay`, `ControlPanel` and the picker panels now comes from
  `useLocale` and can still be overridden by props; `Masonry`, `Mentions` and `BubbleList` reuse the
  headless size / frame helpers, and `canUseDOM` reuses the call-time check from
  `@ew-color-picker/utils`
- Docs: adds an "AI best practices" page, a "Migrating from Ant Design / Element Plus" section with
  18 antd and 22 Element Plus mappings, pages for `ThemeSwitcher`, `Kbd`, `Scrollbar`, `Canvas`,
  `LoadingOverlay`, `ControlPanel`, `RichTextEditor` and `CodeEditor`, the glass theme and on-demand
  CSS guides, a "Mounting inside Shadow DOM" section, and notes that `ew-solid-bits` is opt-in
  (`ew-solid-ui/bits` only re-exports it, so it still needs its own install)
- Shipped with this release: `ew-viewer@0.0.4` (minimal preview mode) and
  `ew-auto-image@0.0.3` (template helpers from `@ew-color-picker/utils`), so the main package depends
  on stable versions of both; `ew-solid-bits`, `ew-solid-press`, the press themes and
  `create-ew-solid-ui` stay on their prerelease lines until they are verified and promoted separately

### Fixed

- `Popover`: the `padding: 0` reset lost to the equally weighted tooltip rule, so the card was
  inset and the arrow sat above it; the reset now wins, and the arrow picks up `--ew-card` /
  `--ew-line` (with a glass override) instead of the tooltip's transparent fill; `Button` `plain`
  now forwards `style`
- Picker, range and dropdown panels (`DatePicker` / `TimePicker`, `AutoComplete` / `Mentions` /
  `Cascader` / `TreeSelect`) measure the space below on open and flip above the trigger instead of
  running out of the viewport, and `Tour` uses the same geometry with cross-axis clamping instead of
  `translate(-50%)` centering
- `Tooltip`: dropped the `requestHide` override needed by older vendor releases, so click-triggered
  popovers close again through outside click, Esc and `autoClose`
- `Scrollbar` styles were missing from both `styles.css` and `components/scrollbar.css`; the build
  script now discovers component styles from the sources and orders them by their imports instead of
  a hand-maintained list, so newly added components can no longer be left out
- `NumberInput` names its input through `aria-label` / `placeholder` / built-in copy, its step and
  clear buttons get `aria-label` right after mount, and `ControlPanel` number rows use the row label
  as the name, clearing the axe `label` / `button-name` violations
- `FormItem` associates its label with the inner field via `for` / `id`, and the hidden file input of
  `Upload` has an accessible name
- `EWImage` plain mode honours `class`, the collapsed `ProLayout` sider hides the brand title and
  centers the logo, `DataTable` aligns the header select-all checkbox with the rows, and
  `PasswordField` no longer shows a stray divider before the eye button
- `Canvas`: the render loop only runs with a live context while not paused, the `overlay` slot no
  longer swallows pointer events, and `ref` exposes the root container
- The `--ewcp-*` bridge now covers `.ewcp-select`, `.ewcp-select__dropdown` and
  `.ew-control-panel`, and the scoped vendor theme switcher stylesheet ships inside `styles.css`
  plus `styles/vendor/ew-color-picker-theme.css`

## [0.0.12-beta.24] - 2026-12-10

### Changed

- On-demand CSS: each `ew-solid-ui/components/*.css` now starts with `@import`s for the
  components it depends on (e.g. `tabs.css` pulls in `button.css` / `icon.css`), so the
  on-demand setup only needs the components actually used

## [0.0.12-beta.23] - 2026-12-10

### Added

- `Typewriter` (ew-solid-bits): new `render` prop replacing the whole `.ew-typewriter__text`
  element (e.g. with a syntax highlighter); it receives the `value` / `typing` / `progress`
  accessors plus a `cursor` node, so the renderer positions the cursor itself instead of
  getting an extra sibling; shipped as `ew-solid-bits@0.0.6-beta.3`

### Fixed

- `Scrollbar` styles were missing from `styles.css` and `components/scrollbar.css`: the component
  was not registered in the build script's style list, so both the full and the on-demand CSS
  now ship the scrollbar rules

## [0.0.12-beta.22] - 2026-12-10

### Added

- `Typewriter` (ew-solid-bits): a controlled mode plus an imperative instance — `text` changes
  continue from the current progress and `ref` exposes `type` / `pause` / `resume` / `skip` /
  `reset`, with `type` resolving `true` on completion and `false` when interrupted, plus
  `interval` / `autoStart` / `onChar` / `onComplete`; reduced motion writes the full text at once;
  `skip` now accepts the full text directly, plus a new `setValue` for external writes (syncs
  `target` / `cursor` without firing `onChar` / `onComplete`) and a readonly `value` for
  consumers that cannot use the render form, which also covers the case where reduced motion
  suppresses `onChar`; shipped as `ew-solid-bits@0.0.6-beta.1`
- `Scrollbar`: a custom scrollbar that hides the native bars, derives the thumb from the content
  ratio and supports dragging, track clicks, `always`, a `native` mode and instance methods
  (`setScrollTop` / `setScrollLeft` / `update`)
- `ThemeSwitcher`: the custom panel loads its color pickers on demand, so `custom={false}` or a
  closed panel keeps the picker out of the first paint bundle
- `Spin`: the `dots` variant accepts `size` (numbers map to a dot diameter at 1/4) and `paused`
  (keeps the dots but freezes the animation), and exposes `--ew-spin-dot-color-1/2/3` plus
  `--ew-spin-dot-size`
- `ThemeProvider` / `useTheme`: new `vars` and `isDark` accessors so hosts can paint with the
  current theme variables and follow the dark flag
- `ThemeProvider` / `useTheme`: four theme modes — `light` / `dark` / `system` / `custom` — with
  `mode` / `setMode`; the mode, persistence, cross-tab sync and system preference handling are
  delegated to `@ew-color-picker/theme`
- `useTheme`: `custom` and `setCustom` take the semantic input of `@ew-color-picker/theme`
  (`baseColor` required, plus `textColor` / `background` / `scheme` / `gradient` /
  `backgroundGradient`); the full `--ew-*` set is derived from the vendor `deriveTokens`
- `Layout` / `LayoutHeader` / `LayoutSider` / `LayoutContent` / `LayoutFooter`: accept `ref` for
  measuring or anchoring overlays
- New `ew-solid-ui/theme/vendor` sub-path: re-exports the `@ew-color-picker/theme` API
  (`createThemeSwitcher`, `createThemePanel` / `createThemeTabs` / `createThemeSelect`,
  `createThemeManager`, `resolveTheme`, `deriveTokens` and every type), so using the vendor
  switcher forms needs no separate install; the dedicated sub-path keeps the panel / tabs /
  select UI deps out of the main entry

### Changed

- `ThemeSwitcher`: the custom panel now offers the four modes plus three semantic pickers
  (accent / text / base) instead of the four raw `--ew-*` variables
- `useTheme`: `customVars` / `setCustomTheme` / `resetCustomTheme` are replaced by `custom` /
  `setCustom` / `resetTheme` — breaking for the `0.0.12-beta.19` custom-theme API
- `Switch`: the control now sits on `@ew-color-picker/switch`, so the native checkbox,
  `role=switch`, sizes and disabled state come from the vendor, while the loading spinner,
  `checkedText` / `uncheckedText` and rich `label` are rendered by this library into the vendor
  thumb and label slots; the public API is unchanged, `size` maps to the `--small` / `--default` /
  `--large` classes and every `--ew-switch-*` variable is kept; when a controlled parent does not
  accept the change, the native state is pulled back to the controlled value
- `Tabs`: the active key, arrow-key and Home / End movement, `role` / `id` / `aria-*` and the
  roving tabindex now come from `@ew-color-picker/tabs/core` (a DOM-free core) while rendering
  stays Solid + `Button`; `TabItem.children` / `position` / `type` / `closable` are unchanged and
  `aria-controls` is only emitted for tabs that actually own a panel
- `ControlPanel`: toggle rows no longer nest a `<label>` around the switch (which is a label
  itself); the whole row toggles and clicks originating inside the switch are ignored, so the
  value cannot flip twice
- Docs: the Spin dots demo covers sizes, `paused` and the per-dot color tokens; the theme guide
  documents the four modes, the semantic custom input and `vars` / `isDark`
- Docs: the Overview gains a "Migrating from Ant Design / Element Plus" section with two tables —
  18 antd mappings and 22 Element Plus mappings (v-model, el-* child components, scoped slots,
  createForm validation, ElMessageBox and friends) — plus notes on the controlled convention, CSS
  variables and the reactivity model
- Docs: `ew-solid-bits` is called out as an opt-in package — `ew-solid-ui/bits` only re-exports the
  same API, so it still needs `pnpm add ew-solid-bits` plus `import 'ew-solid-bits/styles.css'`;
  the README and the Bits page now spell out the install step

### Fixed

- `ThemeProvider`: a gradient custom background keeps the gradient as `--ew-paper` and derives
  the light-dark scheme from its first stop, while shadow, glass and semantic tokens fall back to
  the matching baseline preset instead of being silently judged light

## [0.0.12-beta.21] - 2026-12-09

### Added

- `Statistic`: new `as="output"`, `for` and `live`, letting live readouts use the native `<output>`
  status semantics and link the controls they report; `live` is off by default (`aria-live="off"`)
  so high-frequency readouts do not flood the reader, while static statistics stay a `div`; the
  `Slider` readout now carries `for` and accepts an external `id` to pair with its range input
- `Icon`: `IconShapeStyle` gains `fillRule` / `clipRule` (`nonzero | evenodd`), so custom `paths`
  shapes can punch holes directly
- `Button`: `ButtonProps` now declares `ref` plus `onPointerDown` / `onPointerUp` /
  `onPointerCancel` / `onWheel`; the plain `ref` is the native `button` / `a`, other variants point
  at the inner button, so custom drag controls (knobs, brush size) no longer need a file-wide
  `@ts-nocheck`
- Docs: the Button page explains that the non-plain `.ew-btn-host` wrapper breaks child selectors,
  and the Guide gains a "Mounting inside Shadow DOM" section covering the `?inline` injection order
  and where overlays live

### Changed

- `ew-solid-press@0.0.6-beta.7` and `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.5`: align
  `@ew-color-picker/utils` to `^2.0.29`, so the docs build resolves the same helpers as `ew-viewer`
  instead of a stale nested copy

### Fixed

- `NumberInput`: the input now has an accessible name (explicit `aria-label`, then `placeholder`,
  then the built-in text) and the step / clear buttons get their `aria-label` right after mount,
  backed by new `numberInput` locale entries (`label` / `increase` / `decrease` / `clear`);
  `ControlPanel` number rows use the row label as the name, clearing the axe `label` / `button-name`
  violations on the `/control-panel` page
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7`: fix the theme package typecheck error about the
  unused `classifyCss` parameter when it pulls in the main package sources; the `0.0.8-beta.6`
  docs-package release stopped at typecheck and never reached npm

## [0.0.12-beta.20] - 2026-12-09

### Fixed

- `Popover`: the `padding: 0` reset on the popper lost to the equally weighted
  `.ew-tooltip-popper.ewcp-tooltip` rule from `tooltip.css`, so the card was inset by 6 / 10px and the
  arrow sat 6px above it; the reset now uses a triple-class selector to win, and the arrow picks up
  `--ew-card` / `--ew-line` (plus a glass override) instead of inheriting the tooltip's transparent
  fill and faint border
- `Button`: `plain` now forwards `style`, so custom palettes no longer have to be pushed into the
  inner `span`; other variants apply it to the host span
- `DatePicker` / `TimePicker`, the date / time range panels and the `AutoComplete` / `Mentions` /
  `Cascader` / `TreeSelect` dropdowns: panels were pinned below the trigger and ran out of the
  viewport near the bottom; they now measure the space below on open (reusing the popper geometry
  from `@ew-color-picker/utils`) and flip above it when needed, with the gap matching each panel's
  CSS (4px / 6px)
- `Tour`: the panel now uses the same geometry, flipping to the opposite side when the preferred
  `placement` does not fit and clamping the cross axis back into the viewport (with 5px padding);
  the `translate(-50%)` centering is gone

## [0.0.12-beta.19] - 2026-12-09

### Added

- `ThemeSwitcher`: adds a custom theme entry after the six presets; it opens a popover panel with
  color pickers for `--ew-accent`, `--ew-paper`, `--ew-card` and `--ew-ink`, switches to the custom
  theme immediately, persists the values under `${storageKey}-custom`, and offers a reset button that
  returns to the classic theme; the new `custom` prop (default `true`) turns the entry off
- `ThemeProvider` / `useTheme`: adds `customVars`, `setCustomTheme` and `resetCustomTheme`; the custom
  theme is built on the classic preset, only the four variables are written as inline styles, the dark
  flag is derived from the luminance of `--ew-paper`, and invalid stored custom data is ignored

## [0.0.12-beta.18] - 2026-12-09

### Added

- `target` on `Affix`, `Anchor`, `BackTop`, `Tour` and `ThemeProvider`, plus the first argument of
  `createFullscreen`, now accept a selector string; all of them resolve elements, selectors and
  accessors through the shared `resolveElement` and still return `undefined` on a miss

## [0.0.12-beta.17] - 2026-12-09

### Changed

- Upgrade `@ew-color-picker/*` to `2.0.30` and regenerate the vendored styles (the color picker gains
  compare rows and a contrast badge); `useStorage` / `ThemeProvider` now import from
  `@ew-color-picker/utils/solid`, so `ew-responsive-store` is no longer a direct dependency;
  `ew-viewer@0.0.4-beta.2`, `ew-auto-image@0.0.3-beta.2`, `ew-solid-press@0.0.6-beta.8`,
  `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.6` and `ew-solid-press-theme-skins@0.0.2-beta.2`
  realign to `^2.0.30`

## [0.0.12-beta.16] - 2026-12-08

### Fixed

- `Dropdown`: the arrow detached from the menu card's rounded corner when clamped to the edge and
  showed a full diamond; widen the arrow safe distance so its base meets the straight edge again

## [0.0.12-beta.15] - 2026-12-08

### Added

- `Dropdown`: adds virtual triggering through `virtualRef` plus controlled `open` / `onOpenChange`,
  and `children` is now optional; any `getBoundingClientRect` anchor opens the menu outside the
  trigger, such as at the pointer on right click, without binding the default trigger events

### Changed

- `Dropdown`: the popper shows its arrow again, with the arrow repeating the card fill and outward
  border so it matches Tooltip and Popover popups

## [0.0.12-beta.14] - 2026-12-08

### Fixed

- Ship the scoped vendor theme switcher stylesheet: the `useThemeSwitcher` UI styles are now bundled into
  `styles.css`, and `styles/vendor/ew-color-picker-theme.css` is published for on-demand setups

## [0.0.12-beta.13] - 2026-12-08

### Added

- New `glass` theme: a light translucent look with a soft gradient page, where cards, popups, inputs, buttons, segmented controls, tabs, layout chrome and table headers gain backdrop blur, an inner rim, an outer border and a specular sheen from `styles/glass.css`; it ships in the full `styles.css`, and the `core.css` plus per-component setup can import `ew-solid-ui/styles/glass.css` on its own. Browsers without `backdrop-filter`, and users who enable reduced transparency, fall back to an opaque surface
- `ew-solid-press@0.0.6-beta.6`: code blocks render as cards with a copy button, demo source keeps
  its copy button in the demo toolbar and is highlighted at build time, while component page source
  stays plain text by default and opts into a site-registered highlighter through
  `themeConfig.codeBlock.highlight` plus `setCodeHighlighter`; adds `themeConfig.codeBlock`
  (`true | false | options`) for the toggle, labels, reset delay and container class, and exports
  `CodeCopyButton`, `CodeSource` / `HighlightedCode` and `resolveCodeBlockOptions` from the runtime
  so no highlighter dependency is bundled
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.4` and `ew-solid-press-theme-minimal@0.0.1-beta.2`:
  add the code block card and copy button styles through `.ew-code-copy` / `.ew-code-copy--copied`
- `ew-solid-pro`: `ProLayout` adds `contentBare`, `contentClass` and `contentStyle`, so the content
  area can drop its default padding or take caller classes and inline styles without overriding
  `.ew-pro-layout__content`
- `ThemeSwitcher`: reads the six themes from `ThemeProvider` and renders `variant="dots" | "tabs" |
  "select"`, with `labels` for display names, `aria-label` for the group name and `onChange` after
  switching; it reuses Button, Tabs and Select instead of a bespoke control
- `ew-viewer@0.0.4-beta.1`: adds `mode: 'minimal'`, a mask-and-image-only preview with a blurred backdrop
  where clicking the mask closes it, skipping the toolbar, thumbnails, title and close button
- `EWImage`: `previewMode="minimal"` passes the minimal viewer mode through, so a click opens the
  mask-and-image preview without toolbar, thumbnails, title or close button
- `Kbd`: keycap component on the native `kbd` element with monospace type and a key shadow;
  `keys` + `separator` render combinations, `size` takes `sm | md`, and `aria-label` names keys that
  screen readers cannot spell out; the Tooltip `kbd` slot now reuses it
- `useThemeSwitcher`: Solid adapter for `@ew-color-picker/theme`, mirroring the official react / vue
  hooks; it mounts the vendor tabs / select / panel UI on a ref and exposes `state`, `mode`,
  `resolved`, `setMode`, `setPalette`, `setCustom` and `reset` while the vendor manager handles
  light / dark / system mode, system preference and persistence for `--ewcp-*` tokens

### Changed

- `Tabs`: tab and panel ids normalize the key, so spaces or special characters can no longer break
  `aria-controls` / `aria-labelledby`; a missing or disabled `activeKey` falls back to the first
  enabled tab instead of rendering no panel
- `Switch`: `name` / `value` / `required` render a hidden checkbox so native forms and `Form` submit
  the same state as the switch, and `size` gains `lg`
- Upgrade `@ew-color-picker/*` to `2.0.29` and add `@ew-color-picker/theme`; `ew-viewer@0.0.4-beta.1`
  and `ew-auto-image@0.0.3-beta.1` take `createElement` / `escapeAttribute` / `toCssUrl` / `handleTemplate`
  from `@ew-color-picker/utils` and bump their peer range to `^2.0.29`; the tooltip vendor CSS is
  regenerated for the arrow border change, and the theme switcher UI ships as a scoped
  `ew-color-picker-theme.css` under `.ewcp-theme-scope` so its `ew-*` classes cannot collide with
  the library components
- `CodeBlock`: the default highlighter is now a built-in lightweight synchronous one (`id: 'ew'`),
  so the main entry no longer depends on highlight.js; ts / tsx / js / jsx / css / html / json /
  bash / md and auto-detection are still built in, and the `CodeHighlighter` contract plus the
  `highlighter` prop are unchanged
- `highlight.js` moves from `dependencies` to an optional `peerDependencies` entry (kept in
  `devDependencies` for tests and docs); `highlightJsHighlighter` and `registerCodeLanguages` move
  to `ew-solid-ui/components/code-block/hljs` and must be registered explicitly

### Fixed

- `Tooltip`: drop the `requestHide` override that existed only because older `@ew-color-picker/tooltip`
  bound pointer events on every popper; 2.0.29 binds them for hover triggers only, so click-triggered
  popovers close again through outside click, Esc and `autoClose`
- `Tabs`: items without `children` no longer render an empty `role="tabpanel"` or an `aria-controls`
  pointing at a missing panel, so admin tab bars no longer need a `display: none` override
- The theme demo sites did not enable `markdown.math` and lacked KaTeX styles, so formulas in the
  writing guide rendered as raw LaTeX; all four theme configs now inherit `math: true` and load the
  KaTeX styles

### Docs

- The press configuration reference documents `themeConfig.codeBlock` and the code block style hooks
- Adds an "AI best practices" page covering ew-solid-ui, pro, bits, charts, press and themes, admin, the CLI and the media utilities, with a prompt template and a pre-commit checklist
- `llms.txt` moves to 0.0.12 and gains the full package list, host and bare usages, the `core.css` entry and the best-practices link
- Docs sidebar entries are left-aligned again: the Button content layer no longer centers icons and labels, and external entries no longer underline on hover
- The CodeBlock docs document the new default engine, the highlight.js subpath and the `highlighter` default
- The Tabs docs document tab-list-only usage plus `closable` / `onClose`, and the ProLayout docs list the three content-area props
- The theme docs now cover 6 themes and explain the glass layer, the `styles/glass.css` import and the fallbacks; the home page, README, `llms.txt` and the ColorPicker notes were updated to match
- Adds a `ThemeSwitcher` page with dots / tabs / select demos, custom labels and the full prop table; the docs header, home page and README theme snippet now use the component instead of local theme dots
- The Switch docs add the `lg` size, the `name` / `value` / `required` form demo and the hidden checkbox note
- Adds a `Kbd` page with single / combination demos, help-dialog shortcuts, sizes and the prop table
- The ThemeSwitcher page adds a live vendor adapter demo for `useThemeSwitcher`, covering light / dark / system mode

## [0.0.12-beta.12] - 2026-12-07

### Added

- `Popover`: adds `hostClass` and `hostStyle`, forwarded to the Tooltip host span to align with the
  Tooltip API when the trigger needs a custom host box
- `Button`: adds `contentClass` for the content wrapper of non-plain variants and centers that
  wrapper by default; `id` and `data-*` are now typed and forwarded
- `Card`: adds `bare`, `style` and `bodyStyle`, and bare mode no longer clips overflowing popups
- `Layout`: `Header`, `Content`, `Footer` and `Sider` accept `bare` to drop their default height,
  padding, border, background and overflow
- `EWImage`: plain mode now honors `class`, and `id` / `data-*` are forwarded on the root container
  or on the native image in plain mode
- Typography components (`Text` / `Title` / `Paragraph` / `Link`) type and forward `id` and `data-*`
- Styles: adds `dist/styles/core.css` and makes `components/*.css` self-contained, so apps can take
  tokens plus per-component CSS instead of the full bundle

### Fixed

- `EWImage`: plain mode silently ignored `class`; it now lands on the native image together with
  `imgClass`

### Docs

- The Canvas and LoadingOverlay docs gain an overlay-slot example and a note that the mask keeps
  `z-index: 1` as a sibling, and Modal documents local light-theme overrides through `--ew-modal-*`

## [0.0.12-beta.11] - 2026-12-07

### Added

- `Tooltip`: adds `hostClass` and `hostStyle` for the host span, so layout overrides in flex rows,
  headings and dialogs no longer need consumer-side selectors
- `Button`: adds `classList` alongside `class`, and the vendor adapter adds and removes the toggled
  class names reactively
- `Icon`: adds the `bullet`, `shot`, `sledge`, `tape` and `glass-pane` tool icons in the existing
  24×24 stroked style, raising the bundled line icons to 130

### Docs

- The Tooltip docs document the host `class` / `hostClass` / `hostStyle` outlets and the
  `appendTo` / `teleported` / `popperStyle` layering options, Progress gains a CSS variable demo
  and the headless guide documents `useVanillaStorage`
- The Canvas frame-rate demo aggregates readings in 500ms windows with tabular numerals, so the
  fps and interval readouts no longer flicker frame by frame

## [0.0.12-beta.10] - 2026-12-07

### Added

- `ControlPanel`: rows accept `layout` (`inline | stacked`) plus `labelWidth` / `controlWidth`, and
  segmented rows accept `minItemWidth`, so narrow panels no longer truncate Chinese labels or need
  CSS hacks
- `Segmented`: adds `minItemWidth`, keeping option widths fixed and scrolling horizontally instead
  of ellipsizing labels
- `Switch`: adds `label`, `aria-label` and `id`; with `label` the whole row renders as a `<label>`,
  so clicking the text toggles the switch and a string label becomes its accessible name
- `Typography.Link`: `bare` no longer applies the Typography base font size and color, so font and
  color inherit from the parent while `type` still applies a semantic color

### Fixed

- The `--ewcp-*` bridge now covers `.ewcp-select`, `.ewcp-select__dropdown` and `.ew-control-panel`,
  so Selects and their portaled dropdowns inside a scoped theme follow `--ew-card` / `--ew-ink` /
  `--ew-line` instead of the vendor defaults

### Docs

- The component docs document the ControlPanel `layout` / `labelWidth` / `controlWidth` /
  `minItemWidth` options, the Segmented `minItemWidth`, the Switch label and the `Link bare`
  inheritance, with a narrow-panel demo

## [0.0.12-beta.9] - 2026-12-07

### Added

- `Typography.Link`: adds `bare`, which renders a native `<a>` without the Button display,
  padding or color, so a whole card or list row can be wrapped in a link and styled by the
  consumer class
- `Empty`: adds `align` (`start | center`) for placeholder cards and exposes the spacing as
  `--ew-empty-gap`
- `Layout`: `Layout` / `Header` / `Sider` / `Content` / `Footer` forward native attributes such
  as `role` to their landmark elements
- `List`: `grid.column` accepts `'auto-fit'` together with `grid.minColumnWidth`, so the column
  count follows the container width without hand-written media queries

### Docs

- The component docs list the new `Typography.Link` `bare`, `Empty` `align`, `Layout` `role` and
  `List` `auto-fit` grid props, with demos and version badges, including a whole-card link example
  and a role-forwarding layout example

## [0.0.12-beta.8] - 2026-12-07

### Added

- `Icon`: adds `paths` for inline custom shape nodes plus `registerIcon` / `unregisterIcon` for
  runtime names, so product icons no longer have to be approximated with built-in glyphs; `name`
  also accepts names registered at runtime
- `Canvas`: adds `contextAttributes` forwarded to `getContext`, `onContextLost` /
  `onContextRestored` for rebuilding GPU resources, an `fps` cap that skips frames while keeping
  `delta` intact, a `maxPixels` budget that lowers the effective DPR by area, and
  `onStats({ fps, frameMs, pixels })` which starts the loop on its own
- `createPerformanceMonitor`: adds configurable `dropBelow` (a number for one level per window or
  `[level 1, level 2]`), `raiseAbove`, `hysteresis`, `degradeOnly` and an `onSample(fps)` callback
- `createFullscreen`: adds an `onChange` option so Esc, system gestures and iPhone video fullscreen
  all report the same state as `isFullscreen`
- `LoadingOverlay`: adds `variant` (`overlay | inline | bar`), `backdrop` and `indeterminate`, so a
  paper-like surface can show a lightweight loading row or a bare progress bar without a dark mask
- `Tooltip`: adds a `kbd` shortcut badge shown next to the content; non-enterable poppers no longer
  take pointer events
- `Button`: adds `shape="circle"` and `iconOnly`, including the plain variant, and warns in
  development when an icon-only button has no `aria-label`
- `ControlPanel`: adds `segmented`, `color` and `number` rows, `range.format` plus `marks`,
  collapsible headings and an `onReset` callback

### Docs

- The component docs list the new `Icon`, `Canvas`, `LoadingOverlay`, `Tooltip`, `Button` and
  `ControlPanel` props with version badges on the new demos, and the headless guide documents the
  new `createPerformanceMonitor` and `createFullscreen` options

## [0.0.12-beta.7] - 2026-12-07

### Fixed

- `ew-viewer@0.0.3`: image URLs are escaped before entering templates, `bg` mode assigns
  `background-image` through CSSOM and titles render via `textContent`, so crafted image entries or
  file names cannot inject attributes or nodes
- `ew-viewer@0.0.3`: clicking the blank area around an image now closes the viewer instead of being
  swallowed by the full-size image box, while the image itself stays clickable
- `Canvas`: the render loop now runs only with a live context and while the canvas is not failed, lost
  or paused, so a failed WebGL creation or a lost context no longer calls `onFrame` every frame, and
  toggling `paused` after a context loss cannot restart the loop
- `ProLayout`: collapsing the sider now hides the brand title and centers the logo, so the admin and
  full templates no longer render wrapped title text next to the logo
- `DataTable`: the header select-all checkbox now aligns with the row checkboxes; the header cell was
  centered by default while body cells were left-aligned
- `PasswordField`: the visibility toggle no longer inherits the suffix fill and divider, so the field
  has no stray vertical line before the eye button

### Added

- `create-ew-solid-ui@0.0.8-beta.1`: adds the `full` template, a production-shaped admin with RBAC
  roles/permissions, login guards, keep-alive route cache, an SWR-style query cache, a mock service
  layer switchable to real APIs, and complete users / orders / products / notifications / settings flows
- `ColorPicker`: adds `colorMode` / `defaultColorMode` / `copyable` / `eyedropper` / `onChangeComplete`,
  and `presets` now accepts labelled colors and grouped palettes, matching ew-color-picker 2.0.27

### Changed

- Bump `@ew-color-picker/*` to `2.0.27`, picking up upstream fixes and new features, and regenerate
  `src/styles/vendor/ew-color-picker*.css`

### Docs

- The demo showcase now lists the `ew-viewer / ew-auto-image` docs site with its homepage cover
- The CLI guide and README document the `full` template and its `--template full` flag
- The `full` template has a live demo at `https://eveningwater.github.io/ew-solid-ui/full/`, built
  from the template source on every docs deployment
- The docs sidebar links both admin demos with deployment-relative URLs, so GitHub Pages and the ESA
  mirror stay on their own host; the official admin case link follows the current host as well

## [0.0.12-beta.5] - 2026-12-06

### Fixed

- `Canvas`: the `overlay` slot no longer swallows pointer events. `.ew-canvas__slot` is
  `pointer-events: none` and a visible `LoadingOverlay` opts back in, so OrbitControls and
  `createPointer` keep working when a loading mask is mounted
- `Canvas` adds a `ref` prop exposing the root container, so recipes such as `createPointer` and
  `createFullscreen` get a real element; the three recipe no longer leaves `stageEl` unassigned

### Added

- `LoadingOverlay` adds an `error` state with `errorLabel`, `retryLabel` and `onRetry`: the spinner and
  progress bar are replaced by a failure message and an optional retry button, and the root switches to
  `role="alert"`; the default texts come from `locale.loadingOverlay.error` / `retry`
- `Canvas` adds `role` (`'img' | 'application'`) and `tabindex` for interactive canvases, plus
  `touchAction` to override the surface's default `touch-action: none`
- Adds headless `captureCanvas` to export a canvas into an image Blob (`type` / `quality`) and download
  it when `filename` is provided
- `ew-solid-press@0.0.6-beta.5` and `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.3` add
  `themeConfig.imagePreview` (`true | false | options`) so content images open in `ew-viewer`, and
  Markdown blocks expose `ew-doc-block--html` / `ew-doc-block--demo` classes

### Docs

- The three recipe now feeds GLTF byte progress into `assets.track` and renders the overlay failure state
  with a retry action, so a single large model no longer jumps from 0 to 100 and a failed load no longer
  leaves the mask stuck
- The three recipe shows `composer.setPixelRatio` / `setSize` inside `onResize`, and the headless guide
  documents `captureCanvas` for share images
- The press demo changelog is backfilled with 0.0.5 and 0.0.6-beta.1 through beta.4

## [0.0.12-beta.4] - 2026-12-06

### Fixed

- `ew-solid-press@0.0.6-beta.4`: container titles now render as real DOM (`.custom-block-title`), and `::: details` outputs native `<details>/<summary>` instead of relying on site-side renderer overrides
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.2` and the default press theme now style `.custom-block-title` for both `<p>` and `<summary>`

### Added

- `ew-solid-press@0.0.6-beta.4`: `markdown.math` enables `$...$` / `$$...$$`; katex is an optional peer and only imported when the switch is on
- `ControlPanel` adds `mode="popover" | "drawer"` with a `trigger` slot, Esc/outside dismissal and an automatic drawer fallback below `mobileBreakpoint`
- Adds headless `bindLoadingManager` to connect three's LoadingManager by item count, preserving existing callbacks
- `createAssetProgress` adds `setExpected` for totals only known at runtime
- `Canvas` adds `quality` to cap DPR by level, and its default `aria-label` now comes from the locale
- `createWebGLSupport` reports `maxTextureSize`, `maxRenderbufferSize`, `maxSamples`, `maxAnisotropy` and `floatRenderTarget` without losing a caller-provided context
- Adds headless `createGLTFLoader` with optional Draco / KTX2 / meshopt and unified disposal; `three` is an optional peer and only imported on demand

### Docs

- The headless guide adds immersive-mode and three integration recipes

## [0.0.12-beta.3] - 2026-12-06

### Added

- `Canvas` adds `onResize`, `paused` and `overlay` for syncing camera/renderer size, pausing the render loop and hosting a persistent loading layer
- `Canvas` adds `bufferMode`; `external` only measures the container and leaves the drawing buffer to renderers such as three
- Adds headless `createAssetProgress` to aggregate multi-asset loading into `progress` / `done` / `failed`
- `ControlPanel` action rows accept `hotkey`, bound through `useHotkey`, while `kbd` stays display-only
- Adds headless `createPointer` for local coordinates / NDC and `createDisposeScope` for reverse-order GPU cleanup

### Changed

- The default fallback text of `Canvas`, `LoadingOverlay` and `ControlPanel` now comes from `useLocale`
  (`canvas.fallback`, `loadingOverlay.label`, `controlPanel.reset`) and can still be overridden by props

### Docs

- The `CodeEditor` docs demo now uses the default ew-code-editor iframe adapter instead of a local
  textarea adapter, and the obsolete textarea styles were removed

## [0.0.12-beta.2] - 2026-12-06

### Added

- `Canvas`: a WebGL / 2D container with a DPR cap, responsive sizing, background pause,
  `webglcontextlost` / `restored` recovery, an SSR placeholder and a loading slot
- `LoadingOverlay`: a canvas loading mask with determinate / indeterminate progress, percentage
  text and fade-out
- `ControlPanel`: a schema-driven control panel with heading / toggle / range / select / action
  rows, `kbd` badges, reset and `storageKey` persistence
- `RichTextEditor`: an adapter-based rich text container with a contenteditable fallback, a
  `createWangEditorAdapter` factory, controlled value, readOnly / disabled states and loading /
  error slots
- `CodeEditor`: an adapter-based code editor that embeds ew-code-editor by default with
  two-way postMessage sync, plus a `createMonacoAdapter` factory, language / theme switching
  and automatic layout
- ew-code-editor gains a `ready` / `change` / `get` / `value` / `readonly` postMessage protocol;
  `CodeEditor` no longer ships a native textarea implementation
- 10 headless capabilities: `createElementSize`, `createAnimationLoop`, `createFullscreen`,
  `createDeviceOrientation`, `useHotkey`, `createWebGLSupport`, `createReducedMotion`,
  `createPerformanceMonitor`, `createIdle` and `createPageVisible`
- Four icons: `fullscreen`, `fullscreen-exit`, `gyroscope` and `camera-reset`
- `Slider` gains an `ariaLabel` prop for sliders without a visible text label
- `createFullscreen` gains an iOS video fallback: without the Fullscreen API it uses
  `webkitEnterFullscreen` / `webkitExitFullscreen` and silently ignores browser rejections
- Docs demos for the three components plus a "3D & immersive capabilities" section in the
  Headless guide

### Changed

- `Masonry` now observes its container through `createElementSize`; `Mentions` and `BubbleList`
  schedule one-off frames through `createFrameScheduler`
- The component count is now 90 and the icon count is 127
- `canUseDOM` now reuses the call-time check from `@ew-color-picker/utils` (a function instead of a
  boolean constant), with call sites updated in `Anchor`, `Confirm`, `Toasts`, `Tour`, `Watermark`,
  `SharePoster`, `SliderCaptcha` and the theme provider, so the SSR check stays correct after
  `window` or `document` is removed
- Dependency upgrade: `@ew-color-picker/*` (`button`, `checkbox`, `core`, `ew-color-picker`,
  `input`, `input-number`, `select`, `style`, `tooltip`, `utils`) from 2.0.25 to 2.0.26;
  `ew-auto-image` and `ew-viewer` dev / peer declarations and the theme skin package follow at
  2.0.26

## [0.0.12-beta.1] - 2026-12-06

### Added

- `InputField` / `TextareaField` gain a `variant="plain"` appearance with no border, radius or
  background, for chat composers and other cases where an outer container provides the chrome

### Changed

- `TextareaField` exposes its shell min height, shell padding and input min height through
  `--ew-field-textarea-control-min-height`, `--ew-field-textarea-padding` and
  `--ew-field-textarea-min-height`; the textarea shell rule now uses `:where()` so a single consumer
  class can override it

### Fixed

- `FormItem` labels are now associated with the inner `InputField` / `TextareaField` via `for`/`id`:
  when no `name` is given, the control reuses the id generated by `FormItem`, so screen readers
  announce the field name and clicking the label focuses the input
- `Upload`'s hidden `input[type=file]` now has an accessible name, defaulting to the upload copy and
  overridable through the child text, so screen readers no longer expose an unlabeled file control

## [ew-solid-press@0.0.6-beta.3] - 2026-12-06

### Changed

- `ew-solid-press` lowers its minimum Node.js version further to 20.0, covering all Node 20.x
  releases with Vite 6; Vite 7/8 still requires `^20.19.0 || >=22.12.0`, and the CLI applies the
  Node 20.19 / 22.12 thresholds with a clear message
- The scaffolded `engines` field is adjusted to `^20.0.0 || >=22.0.0` as well

## [ew-solid-press@0.0.6-beta.2] - 2026-12-06

### Changed

- `ew-solid-press` lowers its minimum Node.js version from 20.19 to 20.10: with Vite 6 it builds and
  previews directly on Node 20.10; the CLI now detects the project's Vite major version and still
  requires `^20.19.0 || >=22.12.0` for Vite 7/8, with a clear message
- The scaffolded `engines` field is adjusted to `^20.10.0 || >=22.12.0` as well

## [ew-solid-press@0.0.6-beta.1] - 2026-12-06

> Released together with the theme packages: `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.1`,
> `ew-solid-press-theme-minimal@0.0.1-beta.1` and `ew-solid-press-theme-skins@0.0.2-beta.1`.

### Added

- New `ew-solid-press-theme-minimal@0.0.1-beta.1`: a theme with no UI-library dependency, built from native
  elements and a single stylesheet with light and dark tokens, and the reference implementation for
  writing your own theme package
- Content scanning maps chapter `index.md` files to their directory (`guide/index.md` → `/guide`)
  instead of collapsing every chapter index onto the site root; the locale root index stays the home
  page and the search index follows the same rule
- `createContentPlugin` rewrites in-site links in Markdown and HTML to base-prefixed absolute paths,
  strips `.md` and normalizes `/index`, and can replace legacy components from older docs sites
  (such as `<PlaygroundEntry />`) with static links

- New `ew-solid-press-theme-skins` package: the theme-default shell plus six color skins (aurora,
  ocean, forest, sunset, sakura, graphite) and a picker-driven custom palette persisted in
  `localStorage`
- The skins theme loads its color picker and styles on demand, keeping them out of the initial bundle
- The `ew-solid-press` default theme ships a mobile navigation drawer (`MobileMenu`): below 820px the
  hamburger opens the top nav groups plus the current chapter sidebar, closing on mask click, Escape
  or a route change, and the drawer is exported from `ew-solid-press/theme-default` so custom themes
  only need to override styles; the top nav also gains grouped dropdowns and a public `NavItem` type

### Fixed

- `ew-solid-press` no longer fails to build when `siteUrl` is not an absolute address: a missing
  protocol is completed with `https://`, while path-only or malformed values skip canonical and
  `sitemap.xml` instead of throwing `Invalid URL` (common when a deploy environment fills
  `EW_SOLID_PRESS_SITE_URL` with a mount path)
- The minimal theme now maps shiki's `--shiki-*` variables to colors, so code blocks are syntax
  highlighted instead of showing only a background
- The demo site's Button example imports `ew-solid-ui/styles.css` itself, so buttons no longer fall
  back to browser defaults when the minimal or default theme renders the page
- The runtime no longer intercepts links to static folders or files inside the site and lets the
  browser navigate instead, so pages such as the theme previews are no longer rendered as an in-app
  404
- The 404 page uses the page layout, no longer reserving a sidebar and outline column, and its
  content is horizontally centered
- On pages without a matched route (404), the locale switch falls back to the target language home
  instead of staying on the same page
- Markdown body links on the demo site carry the site base, so links such as "Getting started" no
  longer point outside `/ew-solid-press/` when the site is served from a sub-path
- `ew-solid-press preview` serves deep links from their `path/index.html` instead of falling back to
  the home page
- Section anchors from search scroll instantly (retrying after mount) so SPA content swaps no longer
  cancel a smooth scroll
- Repeated headings get unique anchors (`fixes` / `fixes-1`) and search entries dedupe ids, so
  MiniSearch no longer fails to initialize; clicking a section result keeps the `#anchor` and
  scrolls to that heading
- The back-to-top button no longer covers footer friend links: both themes reserve space on the
  right of the footer link row
- `ew-solid-press dev` pre-bundles the theme's runtime dependencies, fixing a blank page with
  `does not provide an export named 'default'` from CJS packages such as `highlight.js` when the
  theme is installed from source inside `node_modules`
- `ew-solid-press dev` renders in the browser again: sites have no `index.html` on disk, so the dev
  server now serves a generated HTML shell for navigation requests and points the dependency
  optimizer at the client entry instead of returning 404
- `ew-solid-press` ships declaration files behind `types` export conditions, so the scaffolded
  `ew-solid-press.config.ts` no longer reports TS7016 (implicit `any`) under `strict`
- The `ew-solid-press` CLI prints pnpm dlx cache cleanup commands when a native binding is missing,
  instead of surfacing a raw rolldown stack trace
- Both ew-solid-press themes (`default` and `ew-solid-ui`) render `socialLinks` in the top nav
  actions instead of the footer, matching VitePress and keeping the icons clear of the back-to-top
  button; the footer now only holds the message, copyright and friend links
- `ew-solid-press` 0.0.2 declares Node.js `^20.19.0 || >=22.12.0` and its CLI checks the runtime
  before Vite is loaded, so older Node versions get a clear upgrade message instead of a `node:util`
  `styleText` stack trace during `pnpm dlx ew-solid-press init`
- The default theme header no longer wraps the site title on narrow screens: the title ellipsizes on
  one line, the locale entry shows "中 / EN" below 480px, page scroll is locked while the drawer is
  open, and the fixed sidebar and drawer no longer stack
- The default theme drops the old `is-menu-open` fixed sidebar styles; custom themes that copied the
  old `Layout` must remove `is-menu-open` and switch to `MobileMenu`
- `ew-solid-press-theme-skins` follows the default theme's mobile navigation: it uses the `MobileMenu`
  drawer, drops the `is-menu-open` fixed sidebar and adds `aria-expanded` / `aria-controls` plus the
  narrow-screen locale label to its menu button
- `ew-solid-press-theme-ew-solid-ui` follows the default theme's mobile navigation: it uses the
  `MobileMenu` drawer with mask, Escape, route-change closing, scroll lock, `aria-expanded` /
  `aria-controls` and the narrow-screen "中 / EN" label, dropping the `is-menu-open` fixed sidebar

### Changed

- Shipping with this release: `ew-solid-press@0.0.6` (default theme mobile navigation drawer and
  narrow-screen header fixes), `ew-solid-press-theme-ew-solid-ui@0.0.8` and
  `ew-solid-press-theme-skins@0.0.2` (drawer sync); both themes now require
  `ew-solid-press >=0.0.6 <0.1.0`
- Theme packages live under `packages/ew-solid-press-theme/`: `ew-solid-press-theme-ew-solid-ui`
  moved into that folder and future themes sit beside it, so sites can swap or author their own
  theme package
- Standalone releases accept `ew-solid-press-theme-<name>-v*` tags, while the older
  `ew-solid-press-theme-v*` prefix keeps pointing at the ew-solid-ui theme
- Search indexes h2–h4 sections: results carry an `#anchor`, show a "page > section" breadcrumb and
  scroll to the matching heading, matching VitePress local search granularity
- Search now matches body text and shows a hit snippet; tokenization uses `Intl.Segmenter` so CJK
  queries match by word instead of titles only. Both themes share `createSearchEngine` /
  `createSnippet` from `ew-solid-press/runtime/search`
- Scaffolded sites include a `tsconfig.json` (bundler resolution + `skipLibCheck`) and
  `@types/markdown-it` ships as a dependency, so editors no longer report missing declarations in
  `ew-solid-press.config.ts`
- Projects scaffolded with `ew-solid-press init --theme ew-solid-ui` now install
  `ew-solid-press-theme-ew-solid-ui@^0.0.2`
- `ew-solid-press-theme-ew-solid-ui` bumps to `0.0.7` so the navigation static-link,
  404 centering and locale-fallback fixes actually ship (0.0.6 on npm predates them)
- `create-ew-solid-ui` bumps to `0.0.7` and scaffolds `ew-solid-ui@^0.0.11`

### Docs

- The theming guide documents the skins theme (install, skins, custom palette) and its live preview
  card
- The theming guide gains a "Live preview" section: the built-in `default` theme,
  `ew-solid-press-theme-minimal` and the ew-solid-ui theme each build the same Button component page
  under `/themes/<name>/`, shown in full-width iframes and openable in a new tab
- The theming guide gains an official-theme comparison table and installation notes for the minimal
  theme
- The ew-solid-press demo site gains a showcase page listing docs sites built with the framework,
  with a submit entry backed by a new `use-case-press.yml` issue template; the home page states what
  the framework is and that an official ew-solid-ui theme ships with it
- The ew-solid-press demo site gains a changelog page (`/guide/changelog`) covering the `0.0.x`
  versioning policy, the `beta` dist-tag and the highlights of 0.0.1 through 0.0.4
- The framework guide and the ew-solid-press page state the required Node.js range for scaffolding
  and building, and generated projects carry an `engines.node` field
- The configuration reference notes that `themeConfig.socialLinks` renders social icons in the top nav

## [0.0.11] - 2026-12-05

### Added

- Field components (`InputField` / `PasswordField` / `TextareaField`) gain `controlClass` for the
  container that owns the border and background, so product code no longer targets internal names
  such as `.ew-field__control`
- `TextareaField` gains `ref`, which hands back the native `textarea` for focusing, measuring or
  third-party integration instead of a `querySelector('textarea')` fallback
- `Sender` gains `status` and `footer` slots: `status` sits below the input and above the toolbar
  (attachments, counters, model hints), and `footer` renders after the toolbar, so a real chat
  composer has fixed places for its status row and extra area
- New headless `useFileView`: resolves a `File` or a business key (such as an IndexedDB record id) into
  an object URL ready for `img.src` / `a.href`, classifies images and PDFs by extension and returns an
  open-or-download link. Object URLs are revoked on source changes and unmount, and SVG goes through a
  `data:` URL isolated from the page. A `resolver` adapter supplies business originals, while
  `resolveType` / `openInTab` / `toLink` override type detection and link policy
- New headless `useVoiceInput`: a one-shot voice input state machine (idle / recording / transcribing)
  that records with `MediaRecorder` by default and keeps the elapsed time while transcription goes
  through a `transcribe` adapter. Denied permission, missing devices, insecure contexts, no captured
  audio (`no-audio`), empty results and failed transcription all report a `reason`; recording stops at
  `maxDuration`, a `recorder` adapter replaces the default encoding (e.g. 16kHz WAV), and
  `getAnalyser` drives waveforms
- New headless `useThrottleMarkdownRender`: throttles Markdown updates by the last render cost while
  streaming and collapses bursts into the latest value; with throttling off the latest content is
  returned directly, and re-enabling syncs to the latest text instead of flashing older content
- New `readServerSentEvents` / `ServerSentEventDecoder` (imported from `ew-solid-ui`): incremental
  `text/event-stream` parsing per the WHATWG spec, covering multi-line `data`, comment lines, CRLF
  across chunks, multi-byte characters and reader cancellation on abort
- New headless `useFileDrop`: page-level drag and drop that listens on document by default, counts
  enter/leave depth so children do not flicker the state, accepts only drags carrying `Files` and
  hands the file list to a callback. `enabled` turns it off, `target` points at a container,
  `setHandler` replaces the callback, and listeners are removed on dispose

### Fixed

- The `--ewcp-*` bridge moved from `:root` down to the vendor mount points (`.ew-btn-host`,
  `.ew-checkbox-host`, `.ew-field`, `.ewcp-scope`): custom properties are substituted on the element
  that declares them, so aliases resolved on `:root` snapshotted the root values and a scoped
  `--ew-accent` override never reached vendor components, which kept rendering default brown
  buttons and checkboxes

### Changed

- Upgraded `ew-message` to `0.1.13`: toast type icons now render through a CSS mask and follow the
  text color, while the message markup and options stay the same; the vendored
  `src/styles/vendor/ew-message.css` was regenerated
- Upgraded `@ew-color-picker/*` to `2.0.25` (Button, Checkbox, Field, ColorPicker, Select, Tooltip
  and other vendor-backed components); `useCopy` now reuses `copyText` from
  `@ew-color-picker/utils` instead of a local clipboard implementation, so fallback behavior matches
  upstream
- Shipped in the same release: `ew-solid-press-theme-ew-solid-ui@0.0.7` (navigation static-link,
  404 centering and locale fallback fixes), the first releases of `ew-solid-press-theme-minimal@0.0.1`
  and `ew-solid-press-theme-skins@0.0.1`, and `create-ew-solid-ui@0.0.7` (scaffolds
  `ew-solid-ui@^0.0.11`)

## [0.0.10] - 2026-12-03

### Added

- `CodeBlock` accepts any `CodeHighlighter` through the new `highlighter` prop or
  `setDefaultCodeHighlighter`. highlight.js stays the default and `language` may now be omitted to use
  `highlightAuto` detection; `registerCodeLanguages` / `registerCodeLanguageAlias` extend the built-in
  grammar set, and `createPrismHighlighter(Prism)` adapts Prism without adding a dependency
- The published package ships an SSR bundle (`dist/ssr`) behind the `"ssr"` export condition. Solid JSX
  output is render-mode specific, so SSG consumers such as `ew-solid-press` can bundle the server build
  instead of the client artifact
- `ew-solid-press` gains a `plugins` config and the `DocsPlugin` contract: `configResolved`, `markdownIt`,
  `transformHtml`, `extendRoutes`, `buildStart` and `buildEnd` hooks, executed in `enforce` order
  (`pre` → default → `post`, declaration order within the same tier)
- `themeConfig.footer.links` adds friend links to the documentation footer, rendered between the
  copyright and the social icons in both themes

### Changed

- Documentation typography breathes more: larger gaps below the page title and section headings, a 1.85
  line height for body text, and Markdown blocks keep their own spacing instead of collapsing every
  paragraph margin to zero

### Fixed

- `Spin` merges `class` into the standalone `.ew-spin` root when no `children` are passed, so a
  `variant="dots"` indicator can be sized and colored through its own class instead of global overrides
- Locale-specific theme config: `locales[key].themeConfig` overrides nav, sidebar and footer, and
  in-site links in `nav`, `sidebar` and hero actions resolve against the current locale. Chinese pages
  keep Chinese labels, links stay under `/zh/`, and sidebar active state plus auto grouping follow the
  locale prefix
- Language switching keeps the current page in both directions: switching away from the root locale
  no longer drops the path, and `zh` → root resolves to `/guide/start` instead of a `//guide/start`
  candidate
- Previous/next links follow the sidebar order instead of the route path order, so the first guide page
  has no previous link and the chain matches what the sidebar shows
- Canonical links and `sitemap.xml` keep the configured `base`: a site mounted under a sub-path no
  longer emits URLs at the domain root. The `ew-solid-press` demo accepts `EW_SOLID_PRESS_BASE` and
  `EW_SOLID_PRESS_SITE_URL` to move its mount path for other deployments

### Docs

- The `CodeBlock` page documents auto detection, the `highlighter` prop, Prism wiring and grammar
  registration, with a side-by-side default vs custom highlighter demo
- `ew-solid-press` and `ew-solid-press-theme-ew-solid-ui` ship as standalone packages: stable releases
  publish both after the root package, and the docs workflow deploys the framework demo under
  `/ew-solid-ui/ew-solid-press/`
- Fixed the layout of pages without a sidebar or outline: the body grid now collapses to the columns
  that actually exist, so the home page and mobile article pages no longer render inside a 264px column
- The documentation framework is renamed from `ew-solid-docs` to `ew-solid-press` (CLI `ew-solid-press`,
  config `ew-solid-press.config.ts`, package directory `packages/ew-solid-press`); its theme package is
  now `ew-solid-press-theme-ew-solid-ui`
- Fixed language switching on prerendered pages: the runtime context is reactive again after SPA
  navigation, the alternate-locale link normalizes the locale base (`/zh` vs `/zh/`), and `<html lang>`
  follows the current locale
- The demo site now documents the framework itself (getting started, configuration, writing content,
  component pages, theming) in English and Chinese instead of reusing the ew-solid-ui content
- New Plugins guide covering every hook, a custom markdown-it syntax and `extendRoutes`, plus how
  documentation plugins differ from Vite plugins
- The configuration guide documents locale-level `themeConfig` and the locale-aware link resolution
- The configuration guide documents `themeConfig.footer.links`; the press demo footer links to
  ew-solid-ui and the related eveningwater libraries, and the ew-solid-ui docs footer links back to
  ew-solid-press
- The component docs gain a dedicated ew-solid-press introduction page with a sidebar entry, quick
  start, config sample, capability table and prominent links to the official docs

## [0.0.9] - 2026-12-03

### Added

- `Icon` now supports multi-color pictures: every `IconPart` node (`path` / `rect` / `line` / `circle` /
  `polyline` / `g`) may declare `fill` / `stroke` / `strokeWidth` / `transform` / `opacity` /
  `strokeLinecap` / `strokeLinejoin` (`IconShapeStyle`, all optional, no change to existing icons)
- New `picturePaths` registry with `PictureEntry` (`viewBox` / `defaultSize` / `parts`) and its first
  entry `upload-picture`: a 115×84 drag-to-upload illustration, 84px tall by default with width derived
  from the viewBox ratio, built from three rotated cards, a white arrow and a wave line. `PictureName`
  is folded into `IconName`. The line `upload` icon is kept so the two never clash
- When rendering a picture, `Icon` takes the registered `viewBox` and `defaultSize` and the root stops
  forcing `stroke` / `stroke-width`, so colors come entirely from the nodes and themes cannot tint them
  through `currentColor`
- `Markdown` gains `mathInline` / `mathBlock` / `citation` render hooks and forwards the remaining
  attributes to its root element
- Headless `createMemoryStore`: in-memory state shared across modules. `state` is a read-only proxy
  that tracks top-level keys, `setState` shallow-merges and ignores empty patches, `replaceState`
  swaps the whole object, and `subscribe` calls immediately by default and cleans up with its owner.
  `getState()` returns a plain snapshot ready for IndexedDB / `JSON.stringify`
- CLI (`0.0.6`) gains a `mini` template: a single `Hello, World` plus one button that runs as-is

### Changed

- `Markdown` now uses `isString` / `isNumber` from `@ew-color-picker/utils` instead of `typeof` checks
- `CodeBlock`'s `bash` grammar gains a line-start command rule, so third-party commands (`pnpm`, `npm`),
  `$ cmd` prompts and tree roots are colored like built-ins instead of leaving only comments and `cd`
- `create-ew-solid-ui@0.0.6` now injects `ew-solid-ui@0.0.9` into generated projects instead of pinning
  the previous release

### Docs

- Component demos and guide sections now carry version badges (`DocDemo.since`): newly added capabilities
  show their release next to the title, backfilled for 0.0.1 through 0.0.9. The Headless hooks table gains
  a "Since" column and now also lists `createVirtualizer` (0.0.6)
- The Icon page gains a "Multi-color pictures" demo with a 0.0.9 badge and documents `picturePaths` plus
  how pictures pick their `viewBox` / `defaultSize`; the README icon table gains a picture group
- The CLI guide documents the `mini` template
- The Headless guide gains a `createMemoryStore` example and return table; the README headless section follows

## [0.0.8] - 2026-12-02

### Added

- `ReadAloud` plus headless `useReadAloud`: Web Speech API by default, a caller-provided backend
  TTS adapter (URL / Blob / ArrayBuffer) for custom voices, pause / resume / stop, character or
  playback progress, sentence chunking for long text, and a fully replaceable UI via `children`
- Headless `useImageCompress` / `compressImage`: long-edge limit, WebP encoding with a JPEG
  fallback, byte-size back-off, EXIF orientation, and `compressing` / `error` / `result` state

### Fixed

- The root package now ships the `pro.dutyRoster*` locale keys. The `0.0.7` release was missing
  them, so `ProDutyRoster` rendered its buttons, search placeholder and hints as `undefined`
  when combined with `ew-solid-pro@0.0.5`

### Changed

- `ew-solid-pro` now requires `ew-solid-ui >=0.0.8` (was `>=0.0.4`), shipped as
  `ew-solid-pro@0.0.6` so the broken combination can no longer be installed; the admin peer
  ranges are aligned as well

## [0.0.7] - 2026-12-02

### Added

- `Masonry` aligned with antd: `items` / `itemRender`, responsive `columns` and `gutter` (including
  `[horizontal, vertical]`), `fresh` for continuous measurement, `onLayoutChange` to write columns
  back, plus `classNames` / `styles` semantic slots
- `Tag` aligned with antd v6: preset / status / custom `color`, `variant` (filled / solid / outlined),
  `icon`, `href`, `disabled`, object form `closable`, and `Tag.CheckableTagGroup`
- `Button` gains a `plain` variant: renders the native `button` / `a` with no vendor instance or
  wrapper, leaving the look entirely to your classes (calendar cells, tags, triggers)
- `Anchor` gains `linkAs="button"`, reusing the `Button` link variant while keeping the jump logic
- `Icon` accepts multi-part nodes (`rect` / `line` / `circle` / `polyline` / `g`) and a `viewBox`;
  the `console-illustration` artwork is registered
- `EWImage` gains `plain` (bare `<img>`) and an `onError` callback; `Avatar` now renders its image
  through plain mode with the same failure fallback
- `ColorPicker` gains `options` to forward the remaining `ew-color-picker` constructor options
  (`panelMode` / `panelPlacement` / `hueDirection` / `appendTo` / `boundary` and more)
- `Select` gains `vendorOptions`, while `NumberInput` and `InputField` gain `options`, forwarding the
  remaining `@ew-color-picker/select` / `input-number` / `input` constructor options as-is
  (`clearable` / `tooltip` / `appendTo` / `name` / `formatter` / `parser` / `stringMode` /
  `onEnter`…); controlled values and callbacks stay owned by the components
- `toast.success / error / info / warning` and `pushToast` accept an `options` argument forwarding
  `ew-message` options (`duration` / `position` / `offset` / `gap` / `maxCount` / `zIndex` /
  `showClose` / `showTypeIcon` / `html`…); `<Toasts options>` sets global defaults and the old
  numeric `duration` form still works
- `VideoPlayer` gains `blobVideoType` (the MIME type used with `fetchAsBlob`), completing the
  `ew-video-player-pro` constructor options; `AudioPlayer` already exposed every vendor option
- `Tooltip` gains `options` to forward the remaining `@ew-color-picker/tooltip` options
  (`popperStyle` / `appendTo` / `teleported` / `triggerKeys` / `arrowOffset` / `autoClose` /
  `fallbackPlacements` / `ariaLabel` / `onShow` / `onHide`…), synced to the instance on change
- Headless `useStorage` (backed by `ew-responsive-store`) is exported from `ew-solid-ui/headless`
- New design tokens: `--ew-font-size-2xs` / `-md`, `--ew-radius-2xs` / `-xs`,
  `--ew-duration-fast/base/slow`, `--ew-ease`, `--ew-hover-bg` / `-active-bg` / `-selected-bg` /
  `-disabled-bg` / `-disabled-color`, the aliases `--ew-text-color*` / `--ew-surface` /
  `--ew-border-color`, and `--ew-on-dark` for media surfaces
- 83 component stylesheets now declare `--ew-<component>-<property>` variables at their root
  selector (454 in total), enabling per-component theming
- `CodeBlock` gains controlled `open` / `onOpenChange`, so a single button can expand or collapse
  many code blocks at once
- `ew-solid-pro` gains `ProDutyRoster` (shipped with `ew-solid-pro@0.0.5`, root version unchanged):
  a per-date scheduling grid with search filtering, inline editing (shift presets with derived
  ranges), change badges and counters, publish aggregation by date and restore-to-baseline;
  the default three shifts are localized

### Changed

- Hard-coded font sizes, radii and colors in component CSS now reference tokens with no visual
  change; vendor variables (`--btn-*`, `--select-*`, `--checkbox-*`…) keep their names and only
  point back to tokens
- `Bubble` loading state now uses `Spin variant="dots"`, dropping the bespoke dot animation
- Colored solid `Tag` text uses `--ew-tag-on-color`; `Drawer` / `Tour` masks use `--ew-mask`
- Every component comment now carries an English counterpart alongside the Chinese one
  (85 CSS + 89 TSX files)
- `CodeBlock` folding now transitions `max-height` and fades the mask instead of jumping, and
  respects `prefers-reduced-motion`
- `Collapse` panels now animate a `grid-template-rows` 0fr → 1fr transition with a fade, and the
  arrow uses the shared duration tokens; panels stay mounted so the exit animation can play and are
  marked `inert` + `aria-hidden` while closed

### Fixed

- Hard-coded colors on the `ColorPicker` handle shadow, `Progress` stripes and `Spin` mask now use
  tokens, so dark themes no longer show mismatched highlights
- `Icon` now sizes itself by the `viewBox` aspect ratio when one is provided, so wide illustrations
  are no longer rendered as squares and the home illustration keeps its original height
- `ColorPicker` input styles were applied to the `.ewcp-select` wrapper instead of
  `.ewcp-select__trigger`; the trigger is now targeted directly, the interpolation dropdown got an
  opaque surface with a raised stacking level, and option hover / selected states use the state
  tokens
- JSX content on `Bubble` / `BubbleList` (`content={<Text>…</Text>}`) was dropped as an empty
  string, leaving only a hollow outlined pill; non-string content is now rendered as-is
- `Tooltip` `trigger="focus"` never fired: the vendor binds focus / blur on the host `span`, and
  focus events do not bubble, so a focused input or button never notified it; focusin / focusout
  are now proxied into focus / blur on the host, and the demo uses an input

### Docs

- The controlled `Tooltip` demo now splits into separate expand / collapse actions: clicking outside
  first reports `onVisibleChange(false)`, so the previous negating toggle cancelled itself out and
  the button looked dead
- `Field` / `Select` / `NumberInput` / `Tooltip` / `Toast` each gained a “Forward vendor options” demo plus an
  `options` (or `vendorOptions` for `Select`) API row, along with a “More API” link to the
  ew-color-picker / ew-message docs
- The headless guide's `useStorage` and `AudioPlayer` / `VideoPlayer` now link to
  ew-responsive-store / ew-audio-player / ew-video-player-pro; `useStorage` already forwards its
  options untouched, so no extra passthrough was needed
- Added a “Design variables” page that extracts 77 global tokens and the variable tables of 83
  components (454 entries) straight from CSS comment blocks, searchable by name, component,
  selector or description
- Added `docs/public/llms.txt`, an AI coding assistant index covering install, Solid conventions,
  the three theming layers, headless hooks, SSR and every component id with doc links
- Component pages now show two buttons next to the title: Hide code / Show code unmounts every
  demo's code block, and Expand all / Collapse all controls their folded state
- Added an “Expand and collapse in batches” CodeBlock demo: each block keeps its own state by index
  while the batch button writes all indexes at once
- Added a “Hide and show code” CodeBlock demo showing how `Show` unmounts a block without leaving a
  placeholder
- Added `scripts/build-variables.mjs`, run before `docs:dev` / `docs:build`, which emits
  `docs/data/variables.generated.ts` so the docs can never drift from the CSS
- The theme page now shows the three override layers (global / component / scoped)
- Documented `EWImage` `plain` / `onError`, and `Icon` `viewBox` / `strokeWidth` / `spin` with an
  illustration example
- Refreshed the demos and props of `Masonry`, `Tag`, `Anchor`, `Button` and `SliderPro`
- New “ProDutyRoster” page with the demo, API table and the row / shift data shapes
- `Tag` demos now match antd: dynamic add/remove (array + Enter in an input), unremovable tags
  (`preventDefault` in `onClose`) and add/remove animation (Web Animations API, zero dependency,
  respects reduced motion)

### Verification notes

- Manual verification needed (visible or behavioral changes):
  - Tokenization: spot-check spacing, font size and radius in `Card` / `Field` / `Tag` / `Table` /
    `Modal` / `DatePicker` against the previous build (pixel-identical by design)
  - `Masonry`: responsive columns, two-value `gutter`, dynamic add/remove and `onLayoutChange`
  - `Tag`: filled / solid / outlined across presets, status and custom colors, plus `disabled`,
    `href` and `closable`
  - `Button` `plain`, `Anchor` `linkAs` and `SliderPro` interactions and keyboard behavior
  - `Icon` illustration `viewBox`, `EWImage` `plain` / `onError`, `Avatar` failure fallback
  - The “Design variables” page search/tables and the `docs:dev` / `docs:build` generation step
- No verification needed (no behavior change):
  - English comments added to components (comment-only diff)
  - `docs/data/variables.generated.ts` (build artifact, regenerated by the script)
  - This changelog itself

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
