import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const vendorDir = path.join(root, 'src/styles/vendor')

const src = path.join(root, 'node_modules/ew-message/dist/ew-message.min.css')
const dest = path.join(vendorDir, 'ew-message.css')

async function run() {
  await mkdir(vendorDir, { recursive: true })
  const css = await readFile(src, 'utf8')
  const header =
    '/* ==========================================================================\n' +
    ' * ew-message vendor styles（由 scripts/vendor-ew-message-css.mjs 生成）\n' +
    ' * 类名前缀与 ew-message 运行时保持一致（ew-），主题变量在 toast.css 中覆盖\n' +
    ' * ========================================================================== */\n'
  await writeFile(dest, header + css)
  console.log('[vendor:message] 已生成 src/styles/vendor/ew-message.css')
}

run().catch(error => {
  console.error('[vendor:message] 失败：', error)
  process.exit(1)
})
