import { readFileSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const semver = require('semver')

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = path => JSON.parse(readFileSync(resolve(rootDir, path), 'utf8'))

/** 工作区内所有包名 → 版本 */
const versions = {}
const rootPkg = readJson('package.json')
versions[rootPkg.name] = rootPkg.version

const packagesDir = resolve(rootDir, 'packages')
const packageDirs = readdirSync(packagesDir).filter(entry =>
  statSync(resolve(packagesDir, entry)).isDirectory(),
)

for (const entry of packageDirs) {
  try {
    const pkg = readJson(`packages/${entry}/package.json`)
    versions[pkg.name] = pkg.version
  } catch {
    // 没有 package.json 的目录跳过
  }
}

/**
 * 校验扩展包的 peer 区间是否包含工作区版本。
 * 背景：源码写 workspace:* 时发布会被替换成精确版本，新项目装核心包会拿到 unmet peer 警告。
 */
const failures = []

for (const entry of packageDirs) {
  let pkg
  try {
    pkg = readJson(`packages/${entry}/package.json`)
  } catch {
    continue
  }

  for (const [name, range] of Object.entries(pkg.peerDependencies ?? {})) {
    const local = versions[name]
    // 外部 peer（solid-js / echarts / @ew-color-picker/*）不在本仓库校验范围
    if (!local) continue

    if (typeof range !== 'string' || range.startsWith('workspace:')) {
      failures.push(`${pkg.name}: peer "${name}": "${range}" 会在发布时被替换成精确版本`)
      continue
    }
    if (!semver.satisfies(local, range)) {
      failures.push(`${pkg.name}: peer "${name}": "${range}" 不包含工作区版本 ${local}`)
    }
  }
}

if (failures.length) {
  console.error('peer 校验失败：')
  for (const line of failures) console.error(`- ${line}`)
  process.exit(1)
}

console.log('peer 校验通过：扩展包的本地 peer 区间均包含工作区版本')