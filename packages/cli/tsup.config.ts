import { defineConfig } from 'tsup'

/** CLI：仅依赖 Node 内置模块，打成单个 esm 文件 */
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm'],
  platform: 'node',
  target: 'node18',
  clean: true,
  sourcemap: false,
  treeshake: true,
  banner: { js: '#!/usr/bin/env node' },
  outExtension: () => ({ js: '.mjs' }),
})
