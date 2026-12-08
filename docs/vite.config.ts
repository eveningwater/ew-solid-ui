import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

const root = fileURLToPath(new URL('..', import.meta.url))
const docsRoot = fileURLToPath(new URL('.', import.meta.url))

/** 文档站：Vite + Solid 自建，直接复用组件库源码与样式 */
export default defineConfig({
  root: docsRoot,
  base: './',
  plugins: [solid()],
  resolve: {
    alias: {
      'ew-solid-ui/styles.css': fileURLToPath(new URL('../src/styles/index.css', import.meta.url)),
      'ew-solid-ui/headless': fileURLToPath(new URL('../src/headless/index.ts', import.meta.url)),
      'ew-solid-ui/locale': fileURLToPath(new URL('../src/locale/index.ts', import.meta.url)),
      'ew-solid-ui/components/code-block/hljs': fileURLToPath(
        new URL('../src/components/code-block/hljs.ts', import.meta.url),
      ),
      'ew-solid-ui': fileURLToPath(new URL('../src/index.ts', import.meta.url)),
      'ew-solid-charts/styles.css': fileURLToPath(
        new URL('../packages/ew-solid-charts/src/charts.css', import.meta.url),
      ),
      'ew-solid-charts': fileURLToPath(
        new URL('../packages/ew-solid-charts/src/index.ts', import.meta.url),
      ),
      'ew-solid-bits/styles.css': fileURLToPath(
        new URL('../packages/ew-solid-bits/src/bits.css', import.meta.url),
      ),
      'ew-solid-bits': fileURLToPath(
        new URL('../packages/ew-solid-bits/src/index.ts', import.meta.url),
      ),
      'ew-solid-pro/styles.css': fileURLToPath(
        new URL('../packages/pro-components/src/pro.css', import.meta.url),
      ),
      'ew-solid-pro': fileURLToPath(
        new URL('../packages/pro-components/src/index.ts', import.meta.url),
      ),
    },
  },
  server: {
    port: 5181,
    fs: { allow: [root] },
  },
  build: {
    outDir: '../docs-dist',
    emptyOutDir: true,
    target: 'es2020',
  },
})
