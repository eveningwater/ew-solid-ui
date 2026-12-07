import { fileURLToPath } from 'node:url'
import { defineDocsConfig } from 'ew-solid-press'
import themeConfig, { KATEX_CSS } from './ew-solid-press.config.theme'

/**
 * 主题预览：用 ew-solid-press-theme-minimal 构建同一份内容，挂到 /themes/minimal/。
 * 主题包以源码形式引入，和用户站点安装后的解析路径一致。
 * Theme preview built with ew-solid-press-theme-minimal, mounted at /themes/minimal/.
 */
const themeSrc = fileURLToPath(new URL('../../../ew-solid-press-theme/minimal/src/', import.meta.url))
const siteBase = process.env.EW_SOLID_PRESS_BASE ?? '/ew-solid-ui/ew-solid-press/'
const base = `${siteBase}themes/minimal/`
const siteUrl =
  process.env.EW_SOLID_PRESS_SITE_URL ?? 'https://eveningwater.github.io/ew-solid-ui/ew-solid-press/'

/** 预览站自己不再嵌预览，避免 iframe 套 iframe 与相对路径错位 */
const stripGallery = (html: string): string =>
  html.replace(/<div class="ew-theme-gallery">[\s\S]*?<\/div>/g, '')

export default defineDocsConfig({
  ...themeConfig,
  base,
  siteUrl: `${siteUrl}themes/minimal/`,
  outDir: 'dist-theme-minimal',
  theme: { entry: `${themeSrc}index.ts` },
  plugins: [
    ...(themeConfig.plugins ?? []),
    { name: 'ew-solid-press:preview-no-gallery', transformHtml: html => stripGallery(html) },
  ],
  head: [
    `<link rel="stylesheet" href="${base}demo.css">`,
    KATEX_CSS,
    '<meta name="robots" content="noindex">',
  ],
})