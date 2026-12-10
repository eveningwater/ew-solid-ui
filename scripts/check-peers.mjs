import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = path => JSON.parse(readFileSync(resolve(rootDir, path), 'utf8'))

/** 工作区内所有包名 → 版本 */
const versions = {}
const rootPkg = readJson('package.json')
versions[rootPkg.name] = rootPkg.version

const packagesDir = resolve(rootDir, 'packages')

/** 收集 packages/* 与 packages/<分组>/<包> 两级目录，主题等分组目录不能漏掉 */
const packageDirs = []
for (const entry of readdirSync(packagesDir)) {
  if (entry === 'node_modules') continue
  const abs = resolve(packagesDir, entry)
  if (!statSync(abs).isDirectory()) continue
  if (existsSync(resolve(abs, 'package.json'))) packageDirs.push(entry)
  for (const nested of readdirSync(abs)) {
    if (nested === 'node_modules') continue
    const nestedAbs = resolve(abs, nested)
    if (statSync(nestedAbs).isDirectory() && existsSync(resolve(nestedAbs, 'package.json'))) {
      packageDirs.push(`${entry}/${nested}`)
    }
  }
}

for (const entry of packageDirs) {
  try {
    const pkg = readJson(`packages/${entry}/package.json`)
    versions[pkg.name] = pkg.version
  } catch {
    // 没有 package.json 的目录跳过
  }
}

// 只做本仓库 peer 用到的最小 semver 判断，避免为脚本引入依赖
/** 预发布号只比较数字部分，避免 0.0.6-beta.1 解析成 NaN / Compare only the numeric core of a prerelease */
const parse = version => version.split('-')[0].split('.').map(Number)
const compare = (a, b) => {
  for (let i = 0; i < 3; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0)
    if (diff) return diff
  }
  return 0
}

const upperBound = value => {
  const [major, minor, patch] = parse(value)
  if (major > 0) return [major + 1, 0, 0]
  if (minor > 0) return [0, minor + 1, 0]
  return [0, 0, patch + 1]
}

const satisfies = (version, range) => {
  const current = parse(version)
  return range
    .trim()
    .split(/\s+/)
    .every(part => {
      if (part === '*' || part === '') return true
      if (part.startsWith('>=')) return compare(current, parse(part.slice(2))) >= 0
      if (part.startsWith('<=')) return compare(current, parse(part.slice(2))) <= 0
      if (part.startsWith('>')) return compare(current, parse(part.slice(1))) > 0
      if (part.startsWith('<')) return compare(current, parse(part.slice(1))) < 0
      if (part.startsWith('^')) {
        const base = part.slice(1)
        return compare(current, parse(base)) >= 0 && compare(current, upperBound(base)) < 0
      }
      if (part.startsWith('~')) {
        const base = parse(part.slice(1))
        return compare(current, base) >= 0 && compare(current, [base[0], base[1] + 1, 0]) < 0
      }
      return compare(current, parse(part)) === 0
    })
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
    if (!satisfies(local, range)) {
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