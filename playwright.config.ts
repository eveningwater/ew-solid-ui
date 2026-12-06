import { defineConfig, devices } from '@playwright/test'

/**
 * 组件库文档站的 E2E / 无障碍 / 视觉回归配置。
 * 只覆盖根包（ew-solid-ui）自身的组件文档页；ew-solid-press 的 E2E 在
 * packages/ew-solid-press/playwright.config.ts，两者互不影响。
 * `pnpm test`（vitest）保持独立，本配置不参与。
 */
const PORT = 4330
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e/components',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.02 },
  },
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 900 },
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  webServer: {
    // docs:dev 会先构建变量与用例数据，再启动文档站；固定端口避免和本机 5173 服务冲突
    command: `pnpm docs:dev --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})