# Changelog

English | [简体中文](./CHANGELOG.zh-CN.md)

All notable changes to `ew-auto-image` are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.3] - 2026-12-10

### Changed

- The template helper `createElement` now comes from `@ew-color-picker/utils`, so the package no
  longer keeps its own node-creation copy.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.30`.

## [0.0.3-beta.2] - 2026-12-09

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.30`.

## [0.0.3-beta.1] - 2026-12-08

### Changed

- The template helper `createElement` now comes from `@ew-color-picker/utils`, so the package no longer keeps its own node-creation copy.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.29`.

## [0.0.2] - 2026-12-01

### Changed

- Hover now pans the long image in two dimensions inside the fixed frame: the cursor x/y position maps to `object-position` x/y, and the image keeps its scale.

### Removed

- The `direction` option; panning is always two-dimensional.
- The darkening overlay on hover; only the bottom progress bar remains.

### Dependencies

- Bump the `@ew-color-picker/utils` peer dependency to `^2.0.23`.

## [0.0.1] - 2026-11-29

First public release, extracted from the legacy `ewAutoImage` plugin.

### Added

- Constructor signature `new EWAutoImage(url, options?, container?)`.
- Options: `scale` (aspect ratio that drives the crop height), `alt` and `direction` (`'vertical' | 'horizontal'`).
- Methods: `update(url, options?)` and `destroy()`.
- ESM, CJS and IIFE builds plus `d.ts`, and a standalone `style.css`.

### Changed

- Styles are no longer injected at runtime. Import `ew-auto-image/style.css` (or link `dist/style.css`) yourself; the `injectStyle` / `styleNonce` options and the injected `<style>` element were removed.
- `update()` now syncs the internal `url`, so later renders no longer reuse the old address.
- All long images in one container are rendered; rendering is no longer skipped once any `.ew-auto-image-item` exists.
- The hover layer uses `display: block` instead of `initial`.
- `destroy()` also unbinds events and clears the `mouseleave` delay timer.

### Fixed

- Multiple instances in the same container no longer overwrite each other's nodes.
- Hover zoom is hidden reliably after the pointer leaves.
