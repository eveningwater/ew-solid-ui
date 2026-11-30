import { defineConfig } from 'tsup'
import { solidPlugin } from 'esbuild-plugin-solid'

/** 独立图表包：solid-js 与 echarts 全部外置，由使用方安装 */
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: 'tsconfig.build.json',
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: 'es2020',
  external: ['solid-js', 'solid-js/web', 'solid-js/store', 'echarts', 'echarts/*'],
  esbuildPlugins: [solidPlugin()],
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' }
  },
})
