# ew-auto-image

English | [简体中文](./README.zh-CN.md)

A plugin that auto-crops long images and pans them inside a fixed frame on hover. One peer dependency: `@ew-color-picker/utils@^2.0.23`.

Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## Install

```bash
npm i ew-auto-image
```

## Quick start

### ESM

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "https://example.com/long.png",
  { scale: 16 / 9, alt: "long image" },
  document.querySelector(".host")!
);
```

One container can hold multiple instances; each renders its own `.ew-auto-image-item` without overwriting the others.

### CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.body);
</script>
```

ESM and CJS builds keep `@ew-color-picker/utils` external (shared with `ew-color-picker`); the IIFE build inlines it and exposes the `EWAutoImage` global.

### Styles

The package does **not** inject styles at runtime, so you need to import the CSS yourself:

```ts
import "ew-auto-image/style.css";
```

With the CDN build, use the `<link>` shown above to load `dist/style.css`. Import it once per document: it is shared by all instances and is not removed by `destroy()`.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | Aspect ratio (not a zoom factor); determines the crop height |
| `alt` | `string` | `'图片加载中'` | Image `alt` |

## Methods

| Method | Description |
| --- | --- |
| `update(url, options?)` | Update the image URL and options, syncing the internal `url` |
| `destroy()` | Unbind events, clear timers and remove the node |

## Differences from the legacy plugin

- **Changed** the hover interaction: the long image now pans in two dimensions inside the fixed frame (cursor x/y maps to `object-position` x/y) instead of following a single axis controlled by `direction`; the option was removed.
- **Removed** the darkening overlay; only the bottom progress bar remains.
- **Removed** runtime style injection and the `injectStyle` / `styleNonce` options; styles are imported statically via `ew-auto-image/style.css`, and the injected `ew-auto-image-style` node no longer exists.
- `update()` syncs the internal `url`, so later `render()` calls no longer reuse the old address.
- All long images in one container are rendered, instead of being skipped once any `.ew-auto-image-item` exists.
- The hover layer uses `display: block` instead of `initial`, so a `div` is no longer treated as inline.
- `destroy()` now also unbinds events and clears the `mouseleave` delay timer.

## FAQ

**The hover layer does not follow the cursor?**
Make sure `ew-auto-image/style.css` is imported; without it the overlay is visible from the start and nothing pans.

**SSR / Node environment?**
The constructor checks for a browser environment; elsewhere it logs a warning and returns without touching DOM APIs.
