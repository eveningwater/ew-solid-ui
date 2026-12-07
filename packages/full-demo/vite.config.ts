import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const templateRoot = fileURLToPath(new URL('../cli/templates/full', import.meta.url))

/**
 * full 模板在线演示：直接以模板目录为 root 构建，源码与 CLI 生成结果一致。
 * 部署到子路径时用 FULL_DEMO_BASE 指定，例如 /ew-solid-ui/full/。
 */
export default defineConfig({
  root: templateRoot,
  base: process.env.FULL_DEMO_BASE ?? '/',
  plugins: [
    solid(),
    {
      name: 'full-demo-title',
      transformIndexHtml: html => html.replaceAll('__PROJECT_TITLE__', 'EW Full'),
    },
  ],
  build: {
    outDir: fileURLToPath(new URL('../../full-dist', import.meta.url)),
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      // 模板内的 @/ 指向模板自己的 src
      { find: /^@\//, replacement: `${templateRoot}/src/` },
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
    port: 5187,
    fs: { allow: [repoRoot] },
  },
})