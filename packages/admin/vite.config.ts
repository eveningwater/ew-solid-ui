import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

/** packages/admin 根目录与仓库根目录 */
const adminRoot = fileURLToPath(new URL('.', import.meta.url))
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))

/** 本地示例：直接复用 workspace 源码，无需先构建 */
export default defineConfig({
  root: fileURLToPath(new URL('./playground', import.meta.url)),
  // 部署到子路径时用 ADMIN_DEMO_BASE 指定，例如 /ew-solid-ui/admin/；本地开发保持根路径
  base: process.env.ADMIN_DEMO_BASE ?? '/',
  plugins: [solid()],
  build: {
    outDir: fileURLToPath(new URL('../../admin-dist', import.meta.url)),
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      {
        find: 'ew-solid-ui-admin/styles.css',
        replacement: fileURLToPath(new URL('./src/admin.css', import.meta.url)),
      },
      {
        find: 'ew-solid-ui-admin/router',
        replacement: fileURLToPath(new URL('./src/router/index.tsx', import.meta.url)),
      },
      {
        find: 'ew-solid-ui-admin',
        replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      },
      {
        find: 'ew-solid-ui/styles.css',
        replacement: fileURLToPath(new URL('../../src/styles/index.css', import.meta.url)),
      },
      {
        find: 'ew-solid-ui/headless',
        replacement: fileURLToPath(new URL('../../src/headless/index.ts', import.meta.url)),
      },
      {
        find: 'ew-solid-ui',
        replacement: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
      },
      {
        find: 'ew-solid-pro/styles.css',
        replacement: fileURLToPath(new URL('../pro-components/src/pro.css', import.meta.url)),
      },
      {
        find: 'ew-solid-pro',
        replacement: fileURLToPath(new URL('../pro-components/src/index.ts', import.meta.url)),
      },
      {
        find: 'ew-solid-bits/styles.css',
        replacement: fileURLToPath(new URL('../ew-solid-bits/src/bits.css', import.meta.url)),
      },
      {
        find: 'ew-solid-bits',
        replacement: fileURLToPath(new URL('../ew-solid-bits/src/index.ts', import.meta.url)),
      },
      {
        find: 'ew-solid-charts/styles.css',
        replacement: fileURLToPath(new URL('../ew-solid-charts/src/charts.css', import.meta.url)),
      },
      {
        find: 'ew-solid-charts',
        replacement: fileURLToPath(new URL('../ew-solid-charts/src/index.ts', import.meta.url)),
      },
    ],
  },
  server: {
    port: 5186,
    fs: { allow: [repoRoot] },
  },
})
