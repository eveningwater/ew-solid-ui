#!/usr/bin/env node
// 在任何 Vite / rolldown 模块加载前校验 Node 版本。
// Vite 6 支持 Node 20.x；Vite 7/8 依赖 node:util 的 styleText 等 API，需要 Node 20.19+。
// Check the runtime before Vite/rolldown is imported so older Node versions get a clear message.
import { createRequire } from 'node:module'

const NODE_RANGE = '^20.0.0 || >=22.0.0'
const VITE_7_NODE_RANGE = '^20.19.0 || >=22.12.0'
const [major = 0, minor = 0] = process.versions.node.split('.').map(Number)
const supported = major === 20 || major >= 22

if (!supported) {
  console.error(
    `[ew-solid-press] 需要 Node.js ${NODE_RANGE}，当前为 ${process.versions.node}。\n` +
      '  请升级 Node.js 后重试，或使用 nvm / fnm 切换到受支持的版本。',
  )
  process.exit(1)
}

// 解析项目实际使用的 Vite 主版本；解析失败时按宽松处理（脚手架默认安装 Vite 6）
// Resolve the project's Vite major version; stay permissive when it cannot be resolved.
let viteMajor = 0
try {
  const require = createRequire(import.meta.url)
  viteMajor = Number(require('vite/package.json').version.split('.')[0]) || 0
} catch {
  // vite 尚未安装时交给后续步骤报错
}

const needsNewerNodeForVite7 = (major === 20 && minor < 19) || (major === 22 && minor < 12)

if (needsNewerNodeForVite7 && viteMajor >= 7) {
  console.error(
    `[ew-solid-press] 检测到 Vite ${viteMajor}，它需要 Node.js ${VITE_7_NODE_RANGE}，` +
      `当前为 ${process.versions.node}。\n` +
      '  请升级 Node.js 后重试，或把项目的 Vite 降到 6.x。',
  )
  process.exit(1)
}

let run

try {
  ;({ run } = await import('../dist/cli.mjs'))
} catch (error) {
  const message = String(error?.message ?? error)
  // rolldown / Vite 的原生绑定缺失，通常是 pnpm dlx 缓存跨 Node 版本复用后残缺。
  // A missing native binding usually means a broken pnpm dlx cache.
  if (/Cannot find native binding|@rolldown\/binding|rolldown-binding/.test(message)) {
    console.error(
      '[ew-solid-press] 依赖的原生模块缺失，通常是 pnpm dlx 缓存损坏（切换 Node 版本后尤其常见）。\n' +
        '  清理缓存后重试：\n' +
        '    macOS:   rm -rf ~/Library/Caches/pnpm/dlx\n' +
        '    Linux:   rm -rf ~/.cache/pnpm/dlx\n' +
        '    Windows: 删除 %LOCALAPPDATA%\\pnpm-cache\\dlx\n' +
        `  原始错误：${message}`,
    )
    process.exit(1)
  }
  throw error
}

run(process.argv.slice(2)).catch(error => {
  console.error(`[ew-solid-press] ${error?.message ?? error}`)
  process.exit(1)
})