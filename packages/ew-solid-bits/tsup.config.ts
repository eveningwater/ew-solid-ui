import { defineConfig } from 'tsup'
import { solidPlugin } from 'esbuild-plugin-solid'

/** 独立动效包：solid-js 外置，零第三方依赖 */
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: 'tsconfig.build.json',
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2020',
  external: ['solid-js', 'solid-js/web', 'solid-js/store', 'lottie-web'],
  esbuildPlugins: [solidPlugin()],
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' }
  },
})
