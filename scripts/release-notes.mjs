#!/usr/bin/env node
/**
 * 从 CHANGELOG.zh-CN.md 提取指定版本的段落，供 GitHub Release 使用。
 * Print the section for a given version from CHANGELOG.zh-CN.md for GitHub Release notes.
 *
 * 用法 / Usage: node scripts/release-notes.mjs v0.0.8 > notes.md
 */
import { readFileSync } from 'node:fs'

const tag = process.argv[2] ?? ''
const version = tag.replace(/^v/, '')
const changelog = readFileSync(new URL('../CHANGELOG.zh-CN.md', import.meta.url), 'utf8')
const lines = changelog.split(/\r?\n/)

const start = lines.findIndex(line => line.startsWith(`## [${version}]`))
if (start < 0) {
  console.log(`未在 CHANGELOG.zh-CN.md 找到 ${version} 段落，请查看仓库 CHANGELOG。`)
  process.exit(0)
}

let end = lines.length
for (let index = start + 1; index < lines.length; index++) {
  if (lines[index].startsWith('## [')) {
    end = index
    break
  }
}

console.log(lines.slice(start, end).join('\n').trim())