import { defineDocsConfig } from 'ew-solid-press'
import themeConfig, { KATEX_CSS } from './ew-solid-press.config.theme'

/**
 * 仅用于线上演示站：默认挂到主文档站的子路径下。
 * 部署到其它路径时用环境变量覆盖：
 *   EW_SOLID_PRESS_BASE=/ew-solid-press/
 *   EW_SOLID_PRESS_SITE_URL=https://example.com/ew-solid-press/
 * Deploy-only config for the public demo; override the mount path with env vars
 * when the site is served from a different location.
 */
const base = process.env.EW_SOLID_PRESS_BASE ?? '/ew-solid-ui/ew-solid-press/'
const siteUrl =
  process.env.EW_SOLID_PRESS_SITE_URL ??
  'https://eveningwater.github.io/ew-solid-ui/ew-solid-press/'

export default defineDocsConfig({
  ...themeConfig,
  base,
  siteUrl,
  // 主题配置里的 /demo.css 是本地根路径，线上挂在子路径下要带上 base
  head: [`<link rel="stylesheet" href="${base}demo.css">`, KATEX_CSS],
})