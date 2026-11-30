import { defineConfig } from 'tsup'
import { solidPlugin } from 'esbuild-plugin-solid'

/** 后台方案包：solid-js / ew-solid-ui / ew-solid-pro / ew-solid-bits / @solidjs/router 全部外置 */
export default defineConfig({
  entry: { index: 'src/index.ts', router: 'src/router/index.tsx' },
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: 'tsconfig.build.json',
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2020',
  external: [
    'solid-js',
    'solid-js/web',
    'solid-js/store',
    'ew-solid-ui',
    'ew-solid-pro',
    'ew-solid-bits',
    'ew-solid-charts',
    '@solidjs/router',
  ],
  esbuildPlugins: [solidPlugin()],
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' }
  },
})
