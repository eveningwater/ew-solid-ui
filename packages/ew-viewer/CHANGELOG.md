# Changelog

English | [简体中文](./CHANGELOG.zh-CN.md)

All notable changes to `ew-viewer` are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.4] - 2026-12-10

### Added

- `mode: 'minimal'` preview: keeps the mask and image only — no toolbar, thumbnails, title, close
  button or ratio hint; the mask adds a backdrop blur, the image centers in the full viewport, and
  clicking the mask (or the blank area around the image) closes the viewer. `showToolBar`,
  `showCloseBtn` and `zoomOnWheeling` are ignored in this mode.

### Changed

- Template helpers (`createElement`, `escapeAttribute`, `toCssUrl`, `handleTemplate`) now come from
  `@ew-color-picker/utils`, so the package no longer keeps its own escaping and node-creation copies.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.30`.

## [0.0.4-beta.2] - 2026-12-09

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.30`.

## [0.0.4-beta.1] - 2026-12-08

### Added

- `mode: 'minimal'` preview: keeps the mask and image only — no toolbar, thumbnails, title, close button or ratio hint; the mask adds a backdrop blur, the image centers in the full viewport, and clicking the mask (or the blank area around the image) closes the viewer. `showToolBar`, `showCloseBtn` and `zoomOnWheeling` are ignored in this mode.

### Changed

- Template helpers (`createElement`, `escapeAttribute`, `toCssUrl`, `handleTemplate`) now come from `@ew-color-picker/utils`, so the package no longer keeps its own escaping and node-creation copies.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.29`.

## [0.0.3] - 2026-12-07

### Fixed

- Clicking the blank area around an image now closes the viewer: the full-size image box no longer takes pointer hits, while the image itself stays clickable and keeps the viewer open.
- Image URLs are escaped before entering templates, `bg` mode assigns `background-image` through CSSOM, and titles render via `textContent`, so crafted image entries or file names cannot inject attributes or nodes.

## [0.0.2] - 2026-12-01

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.23`.

## [0.0.1] - 2026-11-29

First public release, extracted from the legacy `ewViewer` plugin.

### Added

- Options: `img`, `container`, `previewMode`, `isClickOutside`, `showCloseBtn`, `closeTime`, `zoomOnWheeling`, `autoSize`, `minImageRatio` / `maxImageRatio`, `imageRatio`, `showToolBar`, `currentImageIndex`, `autoOpen`, `loop`, `interval`, `minRotate` / `maxRotate`, `zIndex` and 12 icon options.
- Methods: `viewImage()`, `open()`, `close()`, `update()` and `destroy()`.
- Seamless sliding carousel: slides sit on a flex track with cloned first/last slides, and the track is silently repositioned after crossing the boundary.
- ESM, CJS and IIFE builds plus `d.ts`, and a standalone `style.css`.

### Changed

- Styles are no longer injected at runtime. Import `ew-viewer/style.css` (or link `dist/style.css`) yourself; the `injectStyle` / `styleNonce` options and the injected `<style>` element were removed.
- `destroy()` now performs a full teardown: it unbinds `window` listeners and clears every timer.
- Image measuring loads once and is aligned by index, instead of matching by load order.
- Multiple instances in one container each keep their own root node; events are detected through `data-ew-role` instead of className matching.
- Flipping is a simple toggle.
- Switching images animates along the track instead of fading in and out.

### Fixed

- The image array no longer grows on every `update()`.
- Rotation, flip and size state no longer mismatch when images finish loading out of order.
- Calling fullscreen no longer throws when no image node is rendered.
- Carousel timers are cleared on `destroy()`, and `close()` no longer conflicts with the carousel timer.
