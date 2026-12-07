import { defineDocsConfig } from 'ew-solid-press'
import themeConfig, { KATEX_CSS } from './ew-solid-press.config.theme'

/**
 * 主题预览：用内置 default 主题构建同一份内容，挂到演示站的 /themes/default/ 下，
 * 供主题指南里的 iframe 对比。只在完整站点构建时产出。
 * Theme preview: build the same content with the built-in default theme so the
 * theming guide can embed it in an iframe. Only produced by the full site build.
 */
const siteBase = process.env.EW_SOLID_PRESS_BASE ?? '/ew-solid-ui/ew-solid-press/'
const base = `${siteBase}themes/default/`
const siteUrl =
  process.env.EW_SOLID_PRESS_SITE_URL ?? 'https://eveningwater.github.io/ew-solid-ui/ew-solid-press/'

/** 预览站自己不再嵌预览，避免 iframe 套 iframe 与相对路径错位 */
const stripGallery = (html: string): string =>
  html.replace(/<div class="ew-theme-gallery">[\s\S]*?<\/div>/g, '')

export default defineDocsConfig({
  ...themeConfig,
  base,
  siteUrl: `${siteUrl}themes/default/`,
  outDir: 'dist-theme-default',
  theme: 'default',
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