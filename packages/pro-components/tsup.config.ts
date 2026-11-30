import { defineConfig } from 'tsup'
import { solidPlugin } from 'esbuild-plugin-solid'

/** 高级组件包：solid-js 与 ew-solid-ui 全部外置，基础组件由主包提供 */
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: 'tsconfig.build.json',
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2020',
  external: ['solid-js', 'solid-js/web', 'solid-js/store', 'ew-solid-ui'],
  esbuildPlugins: [solidPlugin()],
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' }
  },
})
