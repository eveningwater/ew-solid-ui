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

const { run } = await import('../dist/cli.mjs')

run(process.argv.slice(2)).catch(error => {
  console.error(`[ew-solid-press] ${error?.message ?? error}`)
  process.exit(1)
})