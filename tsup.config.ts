import { defineConfig, type Options } from 'tsup'
import { existsSync, readdirSync } from 'node:fs'
import { solidPlugin } from 'esbuild-plugin-solid'

/**
 * headless 子入口：每个 hook / 工具单独产出，支持 `ew-solid-ui/headless/useStorage`
 * 这类按需引入，只用 useStorage 时不会连带整包。
 * Headless sub-entries: one output per hook or helper so consumers can import
 * `ew-solid-ui/headless/useStorage` and skip the rest of the bundle.
 */
const headlessEntries = readdirSync('src/headless')
  .filter(file => file.endsWith('.ts') && !file.endsWith('.test.ts') && file !== 'index.ts')
  .map(file => file.replace(/\.ts$/, ''))

/**
 * 按需引入入口：src/components 下每个带 index.ts 的目录都产出独立 chunk，
 * 支持 `ew-solid-ui/components/button` 这类按需引入。
 * 用目录扫描而不是手写清单：漏登记时组件只会内联在 dist/index.mjs 里，
 * 按需引入反而把整包（图标表、Markdown、Viewer、locale）一起拽进来。
 * Per-component entries: every directory under src/components that has an index.ts gets its
 * own chunk, so `ew-solid-ui/components/button` can be imported without the whole bundle.
 * The directory is scanned instead of hand-listed: a missed entry stays inlined in
 * dist/index.mjs and drags the entire module scope into the consumer's bundle.
 */
const componentEntries = readdirSync('src/components', { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(`src/components/${entry.name}/index.ts`))
  .map(entry => entry.name)
  .sort()

const shared: Options = {
  entry: {
    index: 'src/index.ts',
    headless: 'src/headless/index.ts',
    locale: 'src/locale/index.ts',
    charts: 'src/charts/index.ts',
    bits: 'src/bits/index.ts',
    pro: 'src/pro/index.ts',
    // vendor 主题切换器 API 走独立入口，根入口不带 panel / tabs / select 的 UI 依赖
    // The vendor theme switcher API has its own entry so the main entry stays free of the panel / tabs / select UI deps
    'theme/vendor': 'src/theme/vendor.ts',
    // 可选高亮器走独立入口，主入口不引入 highlight.js
    // The optional highlighter has its own entry so the main entry stays free of highlight.js
    'components/code-block/hljs': 'src/components/code-block/hljs.ts',
    ...Object.fromEntries(
      componentEntries.map(name => [`components/${name}`, `src/components/${name}/index.ts`]),
    ),
    // 存储适配器单列入口，`ew-solid-ui/storage` 直接指向这里
    // The storage adapter gets its own entry that `ew-solid-ui/storage` points at
    storage: 'src/headless/useStorage.ts',
    ...Object.fromEntries(
      headlessEntries.map(name => [`headless/${name}`, `src/headless/${name}.ts`]),
    ),
  },
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: 'tsconfig.build.json',
  clean: true,
  sourcemap: true,
  treeshake: true,
  splitting: true,
  target: 'es2020',
  external: [
    'solid-js',
    'solid-js/web',
    'solid-js/store',
    'ew-solid-charts',
    'ew-solid-bits',
    'ew-solid-pro',
    'echarts',
    'echarts/*',
  ],
  esbuildPlugins: [solidPlugin()],
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' }
  },
}

export default defineConfig([
  shared,
  {
    // SSR 产物：Solid 的 JSX 编译结果与渲染模式绑定，客户端产物无法在服务端渲染。
    // 通过 exports 的 "ssr" 条件暴露，供 ew-solid-press 这类 SSG 场景按需选择。
    // SSR output: Solid JSX output is tied to the render mode, so the client
    // artifact cannot render on the server. Exposed via the "ssr" export
    // condition for SSG consumers such as ew-solid-press.
    ...shared,
    outDir: 'dist/ssr',
    format: ['esm'],
    dts: false,
    clean: false,
    sourcemap: false,
    esbuildPlugins: [solidPlugin({ solid: { generate: 'ssr' } })],
    outExtension: () => ({ js: '.mjs' }),
  },
])
