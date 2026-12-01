import { defineConfig } from 'vitest/config'
import solid from 'vite-plugin-solid'

/**
 * SSR 冒烟测试的独立配置。
 * 必须强制 conditions: ['node']，否则会解析到 solid-js/web 的浏览器构建，
 * import 时就触发 delegateEvents 访问 window，误报 window is not defined。
 */
export default defineConfig({
  plugins: [solid({ ssr: true })],
  resolve: { conditions: ['node'] },
  ssr: { resolve: { conditions: ['node'], externalConditions: ['node'] } },
  test: {
    environment: 'node',
    include: ['src/ssr/**/*.spec.tsx'],
  },
})