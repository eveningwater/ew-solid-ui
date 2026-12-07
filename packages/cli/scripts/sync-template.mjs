import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * 构建前同步：
 * 1. 把 packages/admin/src 复制进模板（去掉测试文件），生成的项目里以 @/admin 引用；
 * 2. 读取各包当前版本写入 src/versions.json，生成项目时注入依赖版本。
 */
const cliRoot = fileURLToPath(new URL('..', import.meta.url))
const repoRoot = fileURLToPath(new URL('../../..', import.meta.url))

const adminSrc = join(repoRoot, 'packages/admin/src')
// admin / full 两个模板共用同一份后台方案源码
const adminTargets = [
  join(cliRoot, 'templates/admin/src/admin'),
  join(cliRoot, 'templates/full/src/admin'),
]

for (const adminTarget of adminTargets) {
  await rm(adminTarget, { recursive: true, force: true })
  await mkdir(adminTarget, { recursive: true })
  await cp(adminSrc, adminTarget, {
    recursive: true,
    filter: source => !/\.test\.(ts|tsx)$/.test(source) && !source.endsWith('.DS_Store'),
  })
}

// 模板目录里的 node_modules 只是本地调试残留，构建前清掉，避免随 templates 一起打进发布产物
// Template node_modules are local debug leftovers; clear them so they never ship with templates.
for (const template of ['admin', 'full', 'chat', 'mini']) {
  await rm(join(cliRoot, 'templates', template, 'node_modules'), {
    recursive: true,
    force: true,
  })
}

const versionOf = async dir => {
  const file = join(repoRoot, dir, 'package.json')
  const pkg = JSON.parse(await readFile(file, 'utf8'))
  return pkg.version
}

const versions = {
  'ew-solid-ui': await versionOf('.'),
  'ew-solid-pro': await versionOf('packages/pro-components'),
  'ew-solid-bits': await versionOf('packages/ew-solid-bits'),
  'ew-solid-charts': await versionOf('packages/ew-solid-charts'),
}

await writeFile(join(cliRoot, 'src/versions.json'), `${JSON.stringify(versions, null, 2)}\n`)

console.log('[cli] template synced', versions)
