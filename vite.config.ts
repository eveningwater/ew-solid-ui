import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

const root = fileURLToPath(new URL('.', import.meta.url))
const examplesRoot = fileURLToPath(new URL('./examples', import.meta.url))

/** 仅用于 examples/ 示例页本地预览，不参与组件库发布构建 */
export default defineConfig({
  root: examplesRoot,
  // 示例页会发布到文档站的子路径（/ew-solid-ui/examples/），资源需使用相对路径
  base: './',
  plugins: [solid()],
  resolve: {
    // 注意顺序：更具体的子路径必须放在包名别名之前，否则会被前缀匹配吃掉
    alias: {
      'ew-solid-ui/styles.css': fileURLToPath(new URL('./src/styles/index.css', import.meta.url)),
      'ew-solid-ui/headless': fileURLToPath(new URL('./src/headless/index.ts', import.meta.url)),
      'ew-solid-ui': fileURLToPath(new URL('./src/index.ts', import.meta.url)),
    },
  },
  server: {
    port: 5180,
    fs: { allow: [root] },
  },
  build: {
    outDir: '../examples-dist',
    emptyOutDir: true,
  },
})
