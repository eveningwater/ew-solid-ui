import { defineConfig, type Options } from 'tsup'
import { readdirSync } from 'node:fs'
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

/** 按需引入入口：每个组件目录都产出独立 chunk，支持 `ew-solid-ui/components/button` */
const componentEntries = [
  'button',
  'typography',
  'field',
  'checkbox',
  'chip',
  'badge',
  'icon',
  'code-block',
  'card',
  'alert',
  'tag',
  'avatar',
  'empty',
  'spin',
  'skeleton',
  'form',
  'radio',
  'switch',
  'slider',
  'rate',
  'tabs',
  'menu',
  'dropdown',
  'drawer',
  'popover',
  'descriptions',
  'list',
  'statistic',
  'progress',
  'timeline',
  'collapse',
  'upload',
  'tree',
  'cascader',
  'tree-select',
  'transfer',
  'auto-complete',
  'space',
  'divider',
  'flex',
  'grid',
  'layout',
  'select',
  'tooltip',
  'modal',
  'confirm',
  'toast',
  'table',
  'pc-mob-data',
  'pagination',
  'date-picker',
  'color-picker',
  'number-input',
  'image',
  'kbd',
  'auto-image',
  'bubble',
  'bubble-list',
  'sender',
  'conversations',
  'welcome',
  'prompts',
  'suggestion',
  'video-player',
  'audio-player',
  'read-aloud',
  'segmented',
  'theme-switcher',
  'result',
  'float-button',
  'carousel',
  'notification',
  'splitter',
  'back-top',
  'affix',
  'calendar',
  'input-otp',
  'anchor',
  'breadcrumb',
  'mentions',
  'watermark',
  'masonry',
  'qrcode',
  'tour',
  'slider-captcha',
  'share-poster',
  'canvas',
  'loading-overlay',
  'control-panel',
  'rich-text-editor',
  'code-editor',
]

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
