import { cp, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * 把 examples、admin 与文档框架演示站合并进文档站产物：
 * docs-dist/                文档站（含 playground 与全部组件示例）
 * docs-dist/examples/       交互示例站
 * docs-dist/admin/          后台演示（构建时 ADMIN_DEMO_BASE=/admin/）
 * docs-dist/ew-solid-press/ ew-solid-press 演示站（demo 配置已指向 /ew-solid-ui/ew-solid-press/）
 * docs-dist/ew-solid-press/themes/{default,minimal,skins}/ 主题预览（同一内容换主题构建）
 * docs-dist/404.html        后台入口的副本，兜住 GitHub Pages 上 /admin/xxx 的刷新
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
await copyInto(
  'packages/ew-solid-press/fixtures/basic/dist-theme',
  join(dist, 'ew-solid-press'),
)
// 主题预览：同一份内容用内置主题与极简主题各构建一次
await copyInto(
  'packages/ew-solid-press/fixtures/basic/dist-theme-default',
  join(dist, 'ew-solid-press/themes/default'),
)
await copyInto(
  'packages/ew-solid-press/fixtures/basic/dist-theme-minimal',
  join(dist, 'ew-solid-press/themes/minimal'),
)
await copyInto(
  'packages/ew-solid-press/fixtures/basic/dist-theme-skins',
  join(dist, 'ew-solid-press/themes/skins'),
)

// GitHub Pages 的 404 回退：刷新 /admin/xxx 时返回后台入口，由 history 路由接管
await cp(join(root, 'admin-dist/index.html'), join(dist, '404.html'))
console.log('[assemble-site] admin-dist/index.html -> docs-dist/404.html')
console.log('[assemble-site] done: docs-dist')