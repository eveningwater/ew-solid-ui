/**
 * beta 发布前临时改写版本号 / Temporarily rewrite versions before a beta publish
 *
 * 规则 / Rules:
 * - 主包版本直接取 `--beta=0.0.12-beta.22`（或 env BETA_VERSION）。
 * - 生态包统一改成 `X.Y.Z-beta.N`，N 与主包一致，避免未验证的改动以稳定号发出去；
 *   已经是预发布号的包保持不动，已经发布过该稳定号的包顺延到下一个小版本，
 *   以免 dist-tag 指向比已发布版本更低的号。
 *   Companions become `X.Y.Z-beta.N` with the same N as the root so unverified changes never
 *   ship with a stable number; packages already on a prerelease stay untouched, and a base
 *   version that is already published moves to the next patch instead of going backwards.
 * - 指向本仓库包的 peer 区间同步带上同一个预发布号，否则 beta 版本之间互相不满足。
 *   Peer ranges that target workspace packages get the same prerelease tag, otherwise the beta
 *   versions cannot satisfy each other.
 *
 * 只在 CI runner 内运行，不提交，发布结束后随 runner 丢弃。
 * Runs inside the CI runner only — nothing is committed, the rewrite is discarded afterwards.
 *
 * 用法 / Usage:
 *   node scripts/inject-beta-versions.mjs --beta=0.0.12-beta.22 [--dry-run]
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** 与 release.yml 的发布顺序保持一致 / Mirrors the publish order in release.yml */
const companions = [
  'packages/ew-viewer',
  'packages/ew-auto-image',
  'packages/ew-audio-player',
  'packages/ew-video-player',
  'packages/ew-solid-charts',
  'packages/ew-solid-bits',
  'packages/pro-components',
  'packages/cli',
]

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const betaVersion = (args.find(arg => arg.startsWith('--beta=')) ?? '').slice('--beta='.length) || process.env.BETA_VERSION

if (!betaVersion || !/^\d+\.\d+\.\d+-[0-9A-Za-z.-]+$/.test(betaVersion)) {
  console.error('[beta] 需要形如 --beta=0.0.12-beta.22 的参数 / expected --beta=0.0.12-beta.22')
  process.exit(1)
}

const serial = betaVersion.slice(betaVersion.indexOf('-') + 1) // beta.22

const readPkg = dir => JSON.parse(readFileSync(resolve(rootDir, dir, 'package.json'), 'utf8'))
const writePkg = (dir, pkg) =>
  writeFileSync(resolve(rootDir, dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)

/** 该版本是否已在 npm 上（含 beta 标签）/ Whether the version already exists on npm (any tag) */
const isPublished = (name, version) => {
  try {
    execFileSync('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

/** 生态包的目标版本：预发布号保持原样，稳定号补上 -beta.N / Companions keep their prerelease or gain -beta.N */
const betaOf = version => (version.includes('-') ? version : `${version}-${serial}`)

/**
 * 把 peer 区间里的第一个版本号换成本次实际发布的版本；
 * 用 target 自己的预发布号，已经是 0.0.6-beta.3 这类自有序号的包才不会被改错。
 * Replace the first version token with the published target, using that package's own
 * prerelease so a companion already on `0.0.6-beta.3` is not rewritten to `-beta.23`.
 */
const withPrerelease = (range, target) => {
  let replaced = false
  return range.replace(/\d+\.\d+\.\d+(-[\w.-]+)?/, match => {
    if (replaced || match.includes('-')) return match
    replaced = true
    return target
  })
}

const dirs = ['.', ...companions]
/** 包名 → 目标版本，用于改写 peer 区间 / name → target version, used to rewrite peer ranges */
const targets = new Map()
const plan = []
/** 版本已发布、本轮无需再发的生态包 / Companions whose version is already published and skipped */
const skipped = []

for (const dir of dirs) {
  const pkg = readPkg(dir)
  // 没改动的生态包不参与 beta，避免每次发主包都把生态包重发一遍
  // Companions without a pending version stay out of the beta run entirely.
  if (dir !== '.' && isPublished(pkg.name, pkg.version)) {
    skipped.push(dir)
    continue
  }
  const next = dir === '.' ? betaVersion : betaOf(pkg.version)
  targets.set(pkg.name, next)
  plan.push({ dir, name: pkg.name, from: pkg.version, to: next })
}

for (const { dir } of plan) {
  const pkg = readPkg(dir)
  pkg.version = targets.get(pkg.name)
  for (const [name, range] of Object.entries(pkg.peerDependencies ?? {})) {
    const target = targets.get(name)
    if (!target || !target.includes('-')) continue
    const next = withPrerelease(range, target)
    if (next === range) continue
    console.log(`[beta] peer ${pkg.name} → ${name}: ${range} → ${next}`)
    pkg.peerDependencies[name] = next
  }
  if (!dryRun) writePkg(dir, pkg)
}

// 跳过名单交给流水线，publish 时直接略过这些目录
// Hand the skip list to the workflow so those directories are not published at all.
if (process.env.GITHUB_ENV) {
  appendFileSync(process.env.GITHUB_ENV, `BETA_SKIP_DIRS=${skipped.join(' ')}\n`)
}

for (const { name, from, to } of plan) {
  console.log(`[beta] ${name}: ${from} → ${to}`)
}
for (const dir of skipped) {
  const pkg = readPkg(dir)
  console.log(`[beta] skip ${pkg.name}@${pkg.version}（版本已发布）/ already published`)
}
console.log(dryRun ? '[beta] dry-run，未写入 / not written' : '[beta] 版本与 peer 已临时改写 / versions and peers rewritten')