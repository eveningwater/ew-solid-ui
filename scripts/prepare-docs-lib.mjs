import { access, cp, mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * 把主包与扩展包的构建产物汇总到 docs-dist/lib，
 * 供 ew-code-editor 的 Solid 模板通过 import map 远程加载。
 */
const root = fileURLToPath(new URL('..', import.meta.url))
const target = path.join(root, 'docs-dist/lib')

const bundles = [
  { from: path.join(root, 'dist'), to: target, label: 'ew-solid-ui' },
  { from: path.join(root, 'packages/pro-components/dist'), to: path.join(target, 'pro'), label: 'ew-solid-pro' },
  { from: path.join(root, 'packages/ew-solid-bits/dist'), to: path.join(target, 'bits'), label: 'ew-solid-bits' },
  { from: path.join(root, 'packages/ew-solid-charts/dist'), to: path.join(target, 'charts'), label: 'ew-solid-charts' },
]

await rm(target, { recursive: true, force: true })

for (const bundle of bundles) {
  try {
    await access(bundle.from)
  } catch {
    console.error(`[docs:lib] missing build output for ${bundle.label}: ${bundle.from}`)
    console.error('[docs:lib] run `pnpm build` first')
    process.exit(1)
  }
  await mkdir(path.dirname(bundle.to), { recursive: true })
  await cp(bundle.from, bundle.to, { recursive: true })
}

console.log(`[docs:lib] copied ${bundles.length} packages to ${path.relative(root, target)}`)
