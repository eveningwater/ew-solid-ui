import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const vendorDir = path.join(root, 'src/styles/vendor')

/**
 * 播放器 / 图片查看器厂商样式：原样复制，不做类名前缀改写。
 * 原因：厂商内部子节点类名（ew-video-player-controls / ew-audio-player-btn 等）是硬编码的，
 * 只改根类名会导致 DOM 与选择器不一致、样式整体失效；本库没有同前缀组件，不会冲突。
 * 主题覆盖统一写在对应组件样式里（video-player.css / audio-player.css / image.css 等）。
 */
const files = [
  {
    pkg: 'ew-video-player-pro',
    from: 'node_modules/ew-video-player-pro/dist/style.css',
    to: 'ew-video-player.css',
  },
  {
    pkg: 'ew-audio-player',
    from: 'node_modules/ew-audio-player/dist/style.css',
    to: 'ew-audio-player.css',
  },
  {
    pkg: 'ew-viewer',
    // viewer / auto-image 源码已迁入本仓库 packages/，直接读本地构建产物
    from: 'packages/viewer/dist/style.css',
    to: 'ew-viewer.css',
  },
  {
    pkg: 'ew-auto-image',
    from: 'packages/auto-image/dist/style.css',
    to: 'ew-auto-image.css',
  },
]

async function run() {
  await mkdir(vendorDir, { recursive: true })
  for (const file of files) {
    const css = await readFile(path.join(root, file.from), 'utf8')
    const header =
      '/* ==========================================================================\n' +
      ` * ${file.pkg} vendor styles（由 scripts/vendor-player-css.mjs 生成）\n` +
      ' * 类名与厂商运行时保持一致；主题变量在对应组件样式里覆盖\n' +
      ' * ========================================================================== */\n'
    await writeFile(path.join(vendorDir, file.to), header + css)
    console.log(`[vendor] 已生成 src/styles/vendor/${file.to}`)
  }
}

run().catch(error => {
  console.error('[vendor:player] 失败：', error)
  process.exit(1)
})
