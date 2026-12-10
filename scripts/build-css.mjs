import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const srcDir = path.join(root, 'src')
const distDir = path.join(root, 'dist')

/** 有层叠顺序要求的组件，基础组件在前、依赖组件在后 / Explicit order for cascade-sensitive components */
const orderedComponentNames = [
  'button',
  'typography',
  'field',
  'checkbox',
  'chip',
  'badge',
  'icon',
  'code-block',
  'markdown',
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
  'slider-pro',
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
  'scrollbar',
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

const tokenFiles = ['tokens.css', 'themes.css']

/**
 * 扫描 src/components 得到实际存在的组件样式，新增组件自动纳入，不会再漏登记。
 * 已登记的先按上表顺序输出，未登记的按字母序追加到末尾。
 * Scans src/components so a new component is picked up automatically; the curated order wins
 * where it matters and unlisted components are appended alphabetically.
 */
async function collectComponentNames() {
  const componentsDir = path.join(srcDir, 'components')
  const discovered = (await readdir(componentsDir, { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .filter(name => existsSync(path.join(componentsDir, name, `${name}.css`)))
    .sort()

  const missing = orderedComponentNames.filter(name => !discovered.includes(name))
  if (missing.length) {
    throw new Error(`以下组件在上表中登记但缺少样式文件：${missing.join(', ')}`)
  }

  const appended = discovered.filter(name => !orderedComponentNames.includes(name))
  if (appended.length) {
    console.log(`[build-css] 自动纳入未登记组件：${appended.join(', ')}`)
  }

  return [...orderedComponentNames, ...appended]
}

/** ew-color-picker 的 vendor 样式：一个文件可服务多个组件（color-picker 需要按钮基础样式） */
const vendorFiles = [
  { file: 'vendor/ew-color-picker.css', components: ['color-picker'] },
  { file: 'vendor/ew-color-picker-input.css', components: ['field', 'color-picker'] },
  { file: 'vendor/ew-color-picker-button.css', components: ['button', 'color-picker'] },
  { file: 'vendor/ew-color-picker-checkbox.css', components: ['checkbox'] },
  { file: 'vendor/ew-color-picker-select.css', components: ['select'] },
  { file: 'vendor/ew-color-picker-tooltip.css', components: ['tooltip'] },
  { file: 'vendor/ew-color-picker-input-number.css', components: ['number-input'] },
  // 主题切换器 UI 由 useThemeSwitcher 挂载，不绑定具体组件；只进全量与 styles/vendor 独立入口
  // The vendor theme switcher UI is mounted by useThemeSwitcher, not a component; bundled globally only
  { file: 'vendor/ew-color-picker-theme.css', components: [] },
  { file: 'vendor/ew-message.css', components: ['toast'] },
  { file: 'vendor/ew-video-player.css', components: ['video-player'] },
  { file: 'vendor/ew-audio-player.css', components: ['audio-player'] },
  { file: 'vendor/ew-viewer.css', components: ['image'] },
  { file: 'vendor/ew-auto-image.css', components: ['auto-image'] },
]

/** vendor 变量桥接，必须排在 vendor 之后、组件样式之前 */
const vendorTokens = 'vendor/ew-color-picker-tokens.css'

const read = (relativePath) => readFile(path.join(srcDir, relativePath), 'utf8')

/** 去掉 @import 声明，合并产物里不需要再引入其它文件 */
const stripImports = (css) => css.replace(/^@import\s+[^;]+;\s*$/gm, '')

async function build() {
  await mkdir(distDir, { recursive: true })
  const componentNames = await collectComponentNames()

  /* 1. dist/styles.css —— 合并后的完整样式 */
  const chunks = [
    '/* ==========================================================================' +
      '\n * ew-solid-ui · bundled styles' +
      '\n * 由 scripts/build-css.mjs 自动生成，请勿直接修改' +
      '\n * ========================================================================== */\n',
  ]

  for (const file of tokenFiles) {
    const css = await read(`styles/${file}`)
    chunks.push(`\n/* ---------- styles/${file} ---------- */\n${stripImports(css)}`)
  }

  const vendorCssMap = new Map()
  for (const vendor of vendorFiles) {
    const css = await read(`styles/${vendor.file}`)
    for (const component of vendor.components) {
      vendorCssMap.set(component, `${vendorCssMap.get(component) ?? ''}${css}`)
    }
    chunks.push(`\n/* ---------- styles/${vendor.file} ---------- */\n${css}`)
  }

  const tokensCss = await read(`styles/${vendorTokens}`)
  chunks.push(`\n/* ---------- styles/${vendorTokens} ---------- */\n${tokensCss}`)

  for (const name of componentNames) {
    const css = await read(`components/${name}/${name}.css`)
    chunks.push(`\n/* ---------- components/${name}/${name}.css ---------- */\n${stripImports(css)}`)
  }

  /* 琉璃主题玻璃层：全量样式内置，另出 dist/styles/glass.css 供 core + 按需方案单独引入
   * Glass layer: bundled into the full stylesheet and also emitted standalone for core + on-demand users */
  const glassCss = await read('styles/glass.css')
  chunks.push(`\n/* ---------- styles/glass.css ---------- */\n${stripImports(glassCss)}`)

  await writeFile(path.join(distDir, 'styles.css'), chunks.join('\n'))

  /* 2. dist/styles/*.css —— 可单独引入的令牌 / 主题 / reset / vendor 样式 */
  await mkdir(path.join(distDir, 'styles', 'vendor'), { recursive: true })
  for (const file of [...tokenFiles, 'reset.css']) {
    const css = await read(`styles/${file}`)
    await writeFile(path.join(distDir, 'styles', file), stripImports(css))
  }
  await writeFile(path.join(distDir, 'styles', 'glass.css'), stripImports(glassCss))
  for (const vendor of vendorFiles) {
    const css = await read(`styles/${vendor.file}`)
    await writeFile(path.join(distDir, 'styles', vendor.file), css)
  }
  await writeFile(path.join(distDir, 'styles', vendorTokens), tokensCss)

  /* core.css：reset + 令牌 + 主题，搭配 components/*.css 按需引入；
     vendor 变量桥接随各自的按需文件输出，保证排在同文件 vendor 样式之后 */
  const coreChunks = [
    '/* ==========================================================================' +
      '\n * ew-solid-ui · core styles' +
      '\n * 由 scripts/build-css.mjs 自动生成，请勿直接修改' +
      '\n * ========================================================================== */\n',
  ]
  for (const file of ['reset.css', ...tokenFiles]) {
    const css = await read(`styles/${file}`)
    coreChunks.push(`\n/* ---------- styles/${file} ---------- */\n${stripImports(css)}`)
  }
  await writeFile(path.join(distDir, 'styles', 'core.css'), coreChunks.join('\n'))

  /* 3. dist/components/*.css —— 按需引入单个组件样式（color-picker / tooltip / number-input 内联各自的 vendor 样式，保持自包含） */
  await mkdir(path.join(distDir, 'components'), { recursive: true })
  for (const name of componentNames) {
    const css = await read(`components/${name}/${name}.css`)
    const vendorCss = vendorCssMap.get(name)
    const content = vendorCss ? `${vendorCss}\n\n${tokensCss}\n\n${stripImports(css)}` : stripImports(css)
    await writeFile(path.join(distDir, 'components', `${name}.css`), content)
  }

  console.log(
    `[build-css] dist/styles.css + dist/styles/core.css + dist/styles/*.css + dist/components/*.css（${componentNames.length} 个组件）`,
  )
}

build().catch(error => {
  console.error('[build-css] 失败：', error)
  process.exit(1)
})
