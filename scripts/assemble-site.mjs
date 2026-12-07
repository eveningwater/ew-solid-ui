import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * 把 examples、admin、full 与文档框架演示站合并进文档站产物：
 * docs-dist/                文档站（含 playground 与全部组件示例）
 * docs-dist/examples/       交互示例站
 * docs-dist/admin/          后台演示（构建时 ADMIN_DEMO_BASE=/admin/）
 * docs-dist/full/           完整后台模板演示（构建时 FULL_DEMO_BASE=/full/）
 * docs-dist/ew-solid-press/ ew-solid-press 演示站（demo 配置已指向 /ew-solid-ui/ew-solid-press/）
 * docs-dist/ew-solid-press/themes/{default,minimal,skins}/ 主题预览（同一内容换主题构建）
 * docs-dist/404.html        admin 入口副本 + full 路径重定向，兜住 GitHub Pages 上的深链刷新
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
await copyInto('full-dist', join(dist, 'full'))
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

// GitHub Pages 只有一个 404.html：以 admin 入口为底，保留 /admin/xxx 深链；
// 命中 /full/ 的深链则回退到 full 入口，由前端路由接管
const adminIndex = await readFile(join(root, 'admin-dist/index.html'), 'utf8')
const fullRedirect = `<script>
  (function () {
    var marker = '/full/'
    var index = location.pathname.indexOf(marker)
    if (index !== -1) location.replace(location.pathname.slice(0, index) + marker)
  })()
</script>`
const fallback = adminIndex.includes('</head>')
  ? adminIndex.replace('</head>', `${fullRedirect}</head>`)
  : `${fullRedirect}${adminIndex}`
await writeFile(join(dist, '404.html'), fallback)
console.log('[assemble-site] admin-dist/index.html -> docs-dist/404.html (+ /full/ redirect)')
console.log('[assemble-site] done: docs-dist')