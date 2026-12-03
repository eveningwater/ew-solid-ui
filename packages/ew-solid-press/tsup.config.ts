import { defineConfig } from 'tsup'

/**
 * ew-solid-press 的构建：
 * - index/plugin/cli 跑在 Node 侧（配置加载、Vite 插件、SSG 编排）
 * - runtime / theme-default 以源码形式随包发布，由站点构建时的 vite-plugin-solid
 *   按 client / ssr 两种模式分别编译。Solid 的 JSX 编译结果与渲染模式强相关，
 *   预编译产物无法同时用于客户端与 SSR。
 * Runtime and theme-default ship as source and are compiled by the site's
 * vite-plugin-solid for each mode; Solid JSX output is mode-specific, so a
 * prebuilt artifact cannot serve both the client and SSR.
 */
const shared = {
  format: ['esm'] as const,
  target: 'es2020',
  sourcemap: true,
  clean: false,
  splitting: false,
  treeshake: true,
  dts: false,
  external: ['solid-js', 'solid-js/web', 'solid-js/h', 'solid-js/store', 'vite', 'vite-plugin-solid', /^virtual:ew-solid-press/],
  outExtension: () => ({ js: '.mjs' }),
}

export default defineConfig([
  {
    ...shared,
    entry: { index: 'src/index.ts', plugin: 'src/plugin/index.ts' },
    platform: 'node',
    clean: true,
  },
  {
    ...shared,
    entry: { cli: 'src/cli.ts' },
    platform: 'node',
    banner: { js: '#!/usr/bin/env node' },
  },
])