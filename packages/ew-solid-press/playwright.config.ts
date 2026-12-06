import { defineConfig, devices } from '@playwright/test'

/**
 * ew-solid-press 的 E2E / 视觉回归配置。
 * 三套主题的 dev server 共用同一个 Vite 预构建缓存，同时启动会互相把对方的
 * 依赖指纹判成过期（页面拿到 504 Outdated Optimize Dep），所以按主题串行启动，
 * 由 package.json 的 test:e2e 脚本依次跑 default / skins / theme。
 * 视觉快照只跑默认主题，基线按平台区分，建议在本机或 CI 固定镜像里更新。
 * 需要 Node.js ^20.19.0 || >=22.12.0（CLI 会校验）。
 */
const THEMES = {
  default: { port: 4318, base: '/', config: '', projects: ['default-mobile', 'default-desktop'] },
  skins: {
    port: 4319,
    // skins 预览站挂在子路径下
    base: '/ew-solid-ui/ew-solid-press/themes/skins/',
    config: 'ew-solid-press.config.skins.ts',
    projects: ['skins-mobile'],
  },
  theme: {
    port: 4320,
    base: '/',
    config: 'ew-solid-press.config.theme.ts',
    projects: ['theme-mobile'],
  },
} as const

type ThemeName = keyof typeof THEMES
const themeName = (process.env.EW_E2E_THEME ?? 'default') as ThemeName
const theme = THEMES[themeName] ?? THEMES.default

const mobile = { viewport: { width: 375, height: 667 } }
const desktop = { viewport: { width: 1280, height: 800 } }

const projects = [
  {
    name: 'default-mobile',
    testMatch: ['**/mobile-nav.spec.ts', '**/visual-mobile.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...mobile, baseURL: `http://localhost:${THEMES.default.port}` },
  },
  {
    name: 'default-desktop',
    testMatch: ['**/desktop-nav.spec.ts', '**/visual-desktop.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...desktop, baseURL: `http://localhost:${THEMES.default.port}` },
  },
  {
    name: 'skins-mobile',
    testMatch: '**/mobile-nav.spec.ts',
    use: {
      ...devices['Desktop Chrome'],
      ...mobile,
      baseURL: `http://localhost:${THEMES.skins.port}${THEMES.skins.base}`,
    },
  },
  {
    name: 'theme-mobile',
    testMatch: '**/mobile-nav.spec.ts',
    use: { ...devices['Desktop Chrome'], ...mobile, baseURL: `http://localhost:${THEMES.theme.port}` },
  },
]

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.02 },
  },
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
  projects: projects.filter(project => (theme.projects as readonly string[]).includes(project.name)),
  webServer: {
    command: [
      'node',
      'bin/ew-solid-press.mjs',
      'dev',
      '--root',
      'fixtures/basic',
      ...(theme.config ? ['--config', theme.config] : []),
      '--port',
      String(theme.port),
    ].join(' '),
    // 用 port 探活：dev 插件只对浏览器的导航请求返回 HTML，HTTP 探针会拿到 404
    port: theme.port,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})