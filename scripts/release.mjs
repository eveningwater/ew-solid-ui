#!/usr/bin/env node
/**
 * 本地应急发布脚本（常规发布由 release-bot 打 tag 触发 release.yml）
 *
 * 核心原则：package.json 只存稳定版号；beta 版本发布时临时注入，发布后恢复。
 * 发布前会执行 scripts/verify-release.mjs 校验 tag、双 CHANGELOG、[Unreleased] 与工作区。
 *
 *   pnpm release:beta --version 0.0.0-beta.3   → npm publish --tag beta
 *   pnpm release:stable                        → npm publish --tag latest
 *
 * 附加参数：
 *   --skip-build   跳过发布前的 pnpm build
 */

import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const packagePath = fileURLToPath(new URL('../package.json', import.meta.url))
const args = process.argv.slice(2)

const hasFlag = flag => args.includes(flag)
const getOption = name => {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

const fail = message => {
  console.error(`\n[release] ${message}\n`)
  process.exit(1)
}

const run = command => {
  console.log(`\n[release] $ ${command}`)
  execSync(command, { stdio: 'inherit' })
}

const isBeta = hasFlag('--beta')
const isStable = hasFlag('--stable')

if (!isBeta && !isStable) {
  fail('请指定发布类型：--beta（需配合 --version）或 --stable')
}
if (isBeta && isStable) {
  fail('--beta 与 --stable 不能同时使用')
}

const original = readFileSync(packagePath, 'utf8')
const pkg = JSON.parse(original)

const version = isBeta ? getOption('--version') : pkg.version
if (isBeta) {
  if (!version) {
    fail('beta 发布必须显式指定版本号，例如：pnpm release:beta --version 0.0.0-beta.3')
  }
  if (!/^\d+\.\d+\.\d+-beta\.\d+$/.test(version)) {
    fail(`beta 版本号需形如 0.0.0-beta.1，当前为 ${version}`)
  }
} else if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) {
  fail(`package.json 里的版本号 ${pkg.version} 不是稳定版号，无法发布 stable`)
}

// 本地应急发布也走 CI 同款校验：tag、双 CHANGELOG、[Unreleased] 清空、工作区干净
run(`node scripts/verify-release.mjs --tag v${version} --check-git-clean`)

if (!hasFlag('--skip-build')) {
  run('pnpm build')
}

if (isBeta) {
  const backup = JSON.parse(original)
  backup.version = version
  writeFileSync(packagePath, `${JSON.stringify(backup, null, 2)}\n`)

  try {
    run('npm publish --access public --tag beta')
  } finally {
    writeFileSync(packagePath, original)
    console.log(`\n[release] package.json 已恢复为稳定版号 ${pkg.version}`)
  }
} else {
  // 本机没有 OIDC 令牌，provenance 只能在 GitHub Actions 里生成
  console.log('\n[release] 提示：provenance 只在 GitHub Actions 发布时生成，本地发布不含来源证明')
  run('npm publish --access public --tag latest')
}
