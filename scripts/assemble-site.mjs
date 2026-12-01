import { cp, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * 把 examples 与 admin 演示合并进文档站产物：
 * docs-dist/            文档站（含 playground 与全部组件示例）
 * docs-dist/examples/   交互示例站
 * docs-dist/admin/      后台演示（构建时 ADMIN_DEMO_BASE=/admin/）
 */
const root = process.cwd()
const dist = join(root, 'docs-dist')

const copyInto = async (from, to) => {
  const source = join(root, from)
  try {
    await readdir(source)
  } catch {
    throw new Error(`缺少构建产物 ${from}，请先执行对应的构建命令`)
  }
  await rm(to, { recursive: true, force: true })
  await mkdir(to, { recursive: true })
  await cp(source, to, { recursive: true })
  console.log(`[assemble-site] ${from} -> ${to.replace(`${root}/`, '')}`)
}

await copyInto('examples-dist', join(dist, 'examples'))
await copyInto('admin-dist', join(dist, 'admin'))
console.log('[assemble-site] done: docs-dist')