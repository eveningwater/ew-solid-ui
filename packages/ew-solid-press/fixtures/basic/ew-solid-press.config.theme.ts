import { fileURLToPath } from 'node:url'
import { defineDocsConfig } from 'ew-solid-press'

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url))
const themeSrc = fileURLToPath(new URL('../../../ew-solid-press-theme-ew-solid-ui/src/', import.meta.url))

/**
 * 与默认配置内容一致，只把主题换成 ew-solid-ui 主题包，
 * 用于本地验证主题包的构建与交互。
 * Same content as the default config, but with the ew-solid-ui theme package,
 * used to verify the theme build and interactions locally.
 */
export default defineDocsConfig({
  title: 'ew-solid-press',
  description: 'Static documentation framework for Solid.js',
  base: '/',
  srcDir: 'content',
  outDir: 'dist-theme',
  siteUrl: 'https://example.com/',
  theme: { entry: `${themeSrc}index.ts`, css: `${themeSrc}styles.css` },
  // 直接消费组件库与框架运行时源码，SSR 构建时才能按服务端模式编译
  vite: {
    resolve: {
      alias: [
        {
          find: /^ew-solid-ui\/components\/button\.css$/,
          replacement: `${repoRoot}src/components/button/button.css`,
        },
        { find: /^ew-solid-ui\/styles\.css$/, replacement: `${repoRoot}src/styles/index.css` },
        { find: /^ew-solid-ui$/, replacement: `${repoRoot}src/index.ts` },
        {
          find: /^ew-solid-press\/runtime$/,
          replacement: `${repoRoot}packages/ew-solid-press/src/runtime/index.tsx`,
        },
      ],
    },
  },
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      dir: 'zh',
      base: '/zh/',
      // 语言内主题配置：站内链接会自动补上 /zh 前缀
      themeConfig: {
        nav: [
          { text: '指南', link: '/guide/getting-started' },
          { text: '演示', link: '/components/button' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '指南',
              items: [
                { text: '快速开始', link: '/guide/getting-started' },
                { text: '配置参考', link: '/guide/configuration' },
                { text: '编写内容', link: '/guide/writing' },
                { text: '组件文档页', link: '/guide/component-pages' },
                { text: '主题', link: '/guide/theming' },
                { text: '插件', link: '/guide/plugins' },
              ],
            },
          ],
          '/components/': 'auto',
        },
        footer: { message: 'MIT 许可', copyright: '© eveningwater' },
      },
    },
  },
  themeConfig: {
    // ew-solid-ui 的深色主题 id
    darkTheme: 'ink',
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Demo', link: '/components/button' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting started', link: '/guide/getting-started' },
            { text: 'Configuration', link: '/guide/configuration' },
            { text: 'Writing content', link: '/guide/writing' },
            { text: 'Component pages', link: '/guide/component-pages' },
            { text: 'Theming', link: '/guide/theming' },
            { text: 'Plugins', link: '/guide/plugins' },
          ],
        },
      ],
      '/components/': 'auto',
    },
    footer: { message: 'MIT Licensed', copyright: '© eveningwater' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/eveningwater/ew-solid-ui' }],
  },
  componentDocs: {
    dataDir: 'data',
    demosDir: 'demos',
    routePrefix: '/components/',
  },
})