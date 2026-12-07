---
title: Configuration
description: Reference for the ew-solid-press config file
---

The config file default-exports the result of `defineDocsConfig`:

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: 'My docs',
  description: 'Documentation built with ew-solid-press',
  srcDir: 'content',
  outDir: 'dist',
})
```

## Site

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | — (required) | Site title, used in the header and page titles |
| `description` | `string` | `''` | Default meta description |
| `base` | `string` | `'/'` | Deployment base path, normalized to a trailing slash |
| `siteUrl` | `string` | `''` | Absolute site URL, enables canonical links and `sitemap.xml` |
| `srcDir` | `string` | `'content'` | Content root, relative to the config file |
| `outDir` | `string` | `'dist'` | Build output, relative to the config file |
| `cleanUrls` | `boolean` | `true` | Emit `route/index.html` instead of `route.html` |

## Locales

```ts
locales: {
  root: { label: 'English', lang: 'en', dir: 'en' },
  zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
}
```

The first locale is mounted at `/`, later ones at `/<key>/` unless `base` is set. `dir` is relative
to `srcDir`; `lang` becomes the `<html lang>` value. Language switching maps the current page to the
same path in the target locale.

Each locale may declare its own `themeConfig`. Keys present there override the top-level
`themeConfig` (`nav`, `sidebar` and `footer` are replaced, not merged), so every locale can show
localized navigation:

```ts
locales: {
  root: { label: 'English', lang: 'en', dir: 'en' },
  zh: {
    label: '简体中文',
    lang: 'zh-CN',
    dir: 'zh',
    base: '/zh/',
    themeConfig: {
      nav: [{ text: '指南', link: '/guide/getting-started' }],
      sidebar: {
        '/guide/': [
          { text: '指南', items: [{ text: '快速开始', link: '/guide/getting-started' }] },
        ],
      },
    },
  },
}
```

In-site links in `nav`, `sidebar` and home page actions are resolved against the current locale:
`/guide/getting-started` becomes `/zh/guide/getting-started` on a `zh` page, while links that already
start with a locale base stay untouched.

## Theme

| Key | Type | Description |
| --- | --- | --- |
| `theme` | `'default' \| string \| { entry, css }` | Built-in theme, theme package name, or explicit entry |
| `themeConfig` | `object` | Nav, sidebar, outline, search, footer, social links, logo |
| `themeConfig.darkTheme` | `string` | `data-theme` value in dark mode, e.g. `ink` for the ew-solid-ui theme |
| `themeConfig.imagePreview` | `boolean \| object` | Click-to-preview for content images, on by default; pass `false` to disable or an options object |
| `themeConfig.codeBlock` | `boolean \| object` | Card styling, copy button and the component page source highlight switch; cards and copy are on by default, pass `false` to disable or an options object |

See [Theming](/guide/theming) for the theme contract.

`themeConfig.footer.links` appends friend links to the footer. Entries take `{ text, link }` and open
in a new tab:

```ts
themeConfig: {
  footer: {
    message: 'MIT Licensed',
    links: [
      { text: 'ew-solid-ui', link: 'https://eveningwater.github.io/ew-solid-ui/' },
      { text: 'ew-color-picker', link: 'https://eveningwater.github.io/ew-color-picker/' },
    ],
  },
}
```

`themeConfig.socialLinks` renders social icons (`github` / `x` / `discord`) in the top nav actions,
matching VitePress:

```ts
themeConfig: {
  socialLinks: [{ icon: 'github', link: 'https://github.com/eveningwater/ew-solid-ui' }],
}
```

### Image preview

The ew-solid-ui theme handles Markdown content images by default: clicking one opens it in
`ew-viewer`, and images on the same page can be switched. Pass `false` to disable it, or an options
object to tune the gallery, toolbar and zoom:

```ts
themeConfig: {
  imagePreview: {
    previewMode: 'img', // 'img' shows the image, 'bg' fills the background
    gallery: true,      // switch between images on the page
    toolbar: true,      // zoom and rotate toolbar
    wheelZoom: true,    // zoom with the wheel
    closeOnMask: true,  // close when the mask is clicked
    zIndex: 2000,
    minScale: 0.5,
    maxScale: 4,
  },
}
```

Demo blocks and images inside links are left alone so demo interactions and navigation keep working.

### Code blocks

Themes render Markdown code blocks as cards with a copy button; demo source code keeps its copy
button in the demo toolbar. Labels follow the site language and can be tuned with
`themeConfig.codeBlock`:

```ts
themeConfig: {
  codeBlock: {
    copy: true,                      // pass false to hide the copy button
    labels: { copy: 'Copy', copied: 'Copied' },
    resetDelay: 1600,                // milliseconds before the label resets
    class: 'site-code',              // extra class on .ew-doc-code for site-level styling
  },
}
```

Set `themeConfig.codeBlock: false` to turn the whole enhancement off. Themes can restyle it through
`.ew-code-copy`, `.ew-code-copy--copied` and `.ew-doc-code`.

Component page source stays plain text by default: the runtime ships no highlighter. Install one
(for example `highlight.js`) yourself, register it in the theme entry, then flip the switch:

```ts
// theme/index.ts
import { setCodeHighlighter } from 'ew-solid-press/runtime'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'

hljs.registerLanguage('typescript', typescript)

setCodeHighlighter((code, language = 'typescript') =>
  hljs.highlight(code, { language, ignoreIllegals: true }).value,
)

export * from 'ew-solid-press/theme-default'
```

```ts
themeConfig: {
  codeBlock: { highlight: true },
}
```

## Markdown

```ts
markdown: {
  theme: { light: 'github-light', dark: 'github-dark' },
  containers: ['tip', 'warning', 'danger', 'details'],
  lineNumbers: false,
}
```

## Component pages

```ts
componentDocs: {
  dataDir: 'data',
  demosDir: 'demos',
  routePrefix: '/components/',
  propsTable: true,
  versionBadge: true,
}
```

See [Component pages](/guide/component-pages).

## SSR and Vite

```ts
ssr: {
  // packages that must be bundled in server mode, e.g. a library with an "ssr" export condition
  noExternal: ['ew-solid-ui'],
  conditions: ['ssr'],
},
vite: {
  // extra Vite config, merged into both client and server builds
},
```

::: warning
`ssr.noExternal` is only needed when the package ships render-mode-specific output. Plain
dependencies can stay external.
:::

## Other options

| Key | Description |
| --- | --- |
| `head` | Raw tags appended to `<head>` |
| `extraHtml` | Extra HTML files copied to the output as-is |
| `redirects` | Map of old hash routes to new paths, e.g. `{ '#/en/button': '/components/button' }` |
| `vite` | Extra Vite config for the site builds |