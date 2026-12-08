# ew-viewer

English | [简体中文](./README.zh-CN.md)

A lightweight image preview plugin: zoom, rotate, flip, fullscreen, thumbnails and carousel. No third-party UI dependency; one peer dependency, `@ew-color-picker/utils@^2.0.29`.

Release notes live in [CHANGELOG.md](./CHANGELOG.md).

## Install

```bash
npm i ew-viewer
# or
pnpm add ew-viewer
```

## Quick start

### ESM

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["https://example.com/a.png", "https://example.com/b.png"],
  previewMode: "img",
});

// open the first image
viewer.viewImage();
// open the second image
viewer.viewImage(1);
// destroy (unbind listeners, clear timers, remove nodes)
viewer.destroy();
```

You can also pass a URL, an `img` element or an array directly:

```ts
new EWViewer("https://example.com/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

### CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"></script>
<script>
  new EWViewer({ img: ["/a.png", "/b.png"] }).viewImage();
</script>
```

ESM and CJS builds keep `@ew-color-picker/utils` external (installed once, shared with `ew-color-picker`); the IIFE build inlines it and exposes the `EWViewer` global.

### Minimal preview

`mode: 'minimal'` keeps the mask and the image only: no toolbar, thumbnails, title, close button or ratio hint. The mask gets a backdrop blur, the image centers in the full viewport, and clicking the mask (or the blank area around the image) closes the viewer.

```ts
new EWViewer({
  img: "/poster.png",
  previewMode: "img",
  mode: "minimal",
}).viewImage();
```

The `minimal` mode ignores `showToolBar`, `showCloseBtn` and `zoomOnWheeling`; set `isClickOutside: false` if the mask should not close it.

### Styles

The package does **not** inject styles at runtime, so you need to import the CSS yourself:

```ts
import "ew-viewer/style.css";
```

With the CDN build, use the `<link>` shown above to load `dist/style.css`. Import it once per document: it is shared by all instances and is not removed by `destroy()`.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | Image URL or element |
| `container` | `HTMLElement \| string` | `document.body` | Mount container of the viewer |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | Render as background image or `<img>` |
| `mode` | `'default' \| 'minimal'` | `'default'` | `minimal` keeps only the mask and image, with a blurred backdrop; clicking the mask closes |
| `isClickOutside` | `boolean` | `true` | Close when clicking the mask |
| `showCloseBtn` | `boolean` | `true` | Show the close button |
| `closeTime` | `number` | `200` | Open/close animation delay (ms) |
| `zoomOnWheeling` | `boolean` | `true` | Enable wheel zoom |
| `autoSize` | `boolean` | `true` | Recalculate size on window resize |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | Zoom ratio range |
| `imageRatio` | `number` | `0.9` | Initial zoom ratio |
| `showToolBar` | `boolean` | `true` | Show the toolbar |
| `currentImageIndex` | `number` | `0` | Initial image index |
| `autoOpen` | `boolean` | `false` | Open automatically after render |
| `loop` | `boolean` | `true` | Loop head to tail; switching slides, seamless at both ends |
| `interval` | `number` | `5000` | Carousel interval (ms) |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | Rotation limits |
| `zoomInIcon` and 12 icon options | `string` | Built-in SVG | Custom icon HTML |
| `zIndex` | `number` | `2000` | Viewer z-index, also configurable via the `--ew-viewer-z-index` CSS variable |

## Methods

| Method | Description |
| --- | --- |
| `viewImage(index?)` | Open the viewer at a given index |
| `open(time?)` | Show the viewer |
| `close(time?)` | Close the viewer and reset rotation/flip |
| `update()` | Rebuild the viewer with the latest constructor options |
| `destroy()` | Fully destroy; safe to call repeatedly |

## Differences from the legacy plugin

- **New** `zIndex` option.
- Runtime style injection and the `injectStyle` / `styleNonce` options were removed; styles are imported statically via `ew-viewer/style.css`.
- `destroy()` now means a full teardown: it unbinds `window` listeners and clears every timer.
- Image measuring loads once and aligns by **index**, fixing size/rotation mismatches from out-of-order loading and the array growing on every `update()`.
- Multiple instances in one container no longer overwrite each other; event detection uses `data-ew-role` instead of className matching.
- Flipping is a simple toggle, same behaviour as before.
- Switching images now slides along a track: cloned slides at both ends are silently reset after crossing the boundary, giving a seamless loop.
- Class names are unchanged; styles now come from the static `style.css`, so there is no injected `<style>` tag anymore.

## FAQ

**Import fails under SSR / Node?**
All DOM access happens inside the constructor and instance methods. `new EWViewer()` requires a browser; elsewhere it logs a warning and returns early.

**CSP blocks inline styles?**
The package no longer inserts a `<style>` tag — just `import "ew-viewer/style.css"` or link `dist/style.css`, and it is CSP-friendly out of the box.

**Multiple instances in one container?**
Each instance owns its own root node; `destroy()` only removes its own node.

**Do I need to install `@ew-color-picker/utils`?**
Yes, it is a peer dependency (>= `2.0.23`, which provides `createConsoleLogger` and `on(el, type, fn, { signal })` unbinding). npm 7+ and pnpm 8+ install peer dependencies automatically; projects already using `ew-color-picker` share the same copy.
