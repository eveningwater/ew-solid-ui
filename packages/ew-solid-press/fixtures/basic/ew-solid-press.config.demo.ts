import { defineDocsConfig } from 'ew-solid-press'
import themeConfig from './ew-solid-press.config.theme'

/**
 * 仅用于线上演示站：把站点挂到主文档站的子路径下。
 * Deploy-only config for the public demo: mount the site under the main docs sub path.
 */
export default defineDocsConfig({
  ...themeConfig,
  base: '/ew-solid-ui/ew-solid-press/',
  siteUrl: 'https://eveningwater.github.io/ew-solid-ui/ew-solid-press/',
})