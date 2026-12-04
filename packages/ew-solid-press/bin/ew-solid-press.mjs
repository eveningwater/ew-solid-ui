#!/usr/bin/env node
// 在任何 Vite / rolldown 模块加载前校验 Node 版本。
// Vite 7/8 依赖 node:util 的 styleText（Node 20.12+），旧版本会抛难懂的语法错误。
// Check the runtime before Vite/rolldown is imported so older Node versions get a clear message.
const NODE_RANGE = '^20.19.0 || >=22.12.0'
const [major = 0, minor = 0] = process.versions.node.split('.').map(Number)
const supported = major === 20 ? minor >= 19 : major === 22 ? minor >= 12 : major > 22

if (!supported) {
  console.error(
    `[ew-solid-press] 需要 Node.js ${NODE_RANGE}，当前为 ${process.versions.node}。\n` +
      '  请升级 Node.js 后重试，或使用 nvm / fnm 切换到受支持的版本。',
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