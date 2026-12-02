/**
 * 从 CSS 里提取设计令牌与组件变量，生成文档站使用的数据文件。
 * Extracts design tokens and component variables from CSS for the docs site.
 *
 * 用法 / Usage: node scripts/build-variables.mjs
 * 输出 / Output: docs/data/variables.generated.ts
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const componentsDir = join(root, 'src/components')
const tokensFile = join(root, 'src/styles/tokens.css')
const outFile = join(root, 'docs/data/variables.generated.ts')

/** 把「中文 / English」拆成两段；没有英文时 en 为空 */
function splitNote(text) {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return undefined
  const parts = clean.split(' / ')
  if (parts.length === 1) return { zh: clean, en: '' }
  // 找到第一段以英文为主的位置，作为中英分界
  let split = -1
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]
    const ascii = (part.match(/[A-Za-z]/g) ?? []).length
    const cjk = (part.match(/[\u4e00-\u9fff]/g) ?? []).length
    if (ascii > cjk) {
      split = i
      break
    }
  }
  if (split <= 0) return { zh: clean, en: '' }
  return { zh: parts.slice(0, split).join(' / '), en: parts.slice(split).join(' / ') }
}

/** 去掉选择器片段里的注释与多余空白 */
function cleanSelector(fragment) {
  return fragment
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 解析组件 CSS 中所有「可定制变量」区块 */
function parseComponentCss(dirName, css) {
  const groups = []
  let from = 0
  while (true) {
    const marker = css.indexOf('可定制变量', from)
    if (marker === -1) break
    const open = css.lastIndexOf('{', marker)
    const prevClose = Math.max(css.lastIndexOf('}', open), css.lastIndexOf(';', open))
    const selector = cleanSelector(css.slice(prevClose + 1, open))
    const close = css.indexOf('}', marker)
    const body = css.slice(marker, close === -1 ? css.length : close)
    from = close === -1 ? css.length : close + 1

    const vars = []
    let pending = ''
    for (const raw of body.split('\n')) {
      const line = raw.trim()
      if (!line) continue
      const commentOnly = line.match(/^\/\*\s*([\s\S]*?)\s*\*\/$/)
      if (commentOnly) {
        const text = commentOnly[1]
        if (!text.startsWith('----------')) pending = text
        continue
      }
      const decl = line.match(/^(--ew-[a-z0-9-]+)\s*:\s*([\s\S]*?);(.*)$/)
      if (!decl) continue
      let value = decl[2].trim()
      const trailing = decl[3].match(/\/\*\s*([\s\S]*?)\s*\*\//)
      const note = splitNote(trailing ? trailing[1] : pending)
      pending = ''
      value = value.replace(/\s+/g, ' ')
      vars.push({ name: decl[1], value, ...(note ? { note } : {}) })
    }

    if (vars.length && selector) groups.push({ component: dirName, selector, vars })
  }
  return groups
}

/** 解析 tokens.css 里的全局令牌 */
function parseGlobalTokens(css) {
  const rows = []
  let pending = ''
  const lines = css.split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim()
    if (!line) continue
    const commentOnly = line.match(/^\/\*\s*([\s\S]*)\*\//)
    if (commentOnly && !line.startsWith('--')) {
      const text = commentOnly[1]
      if (!text.startsWith('----------')) pending = text
      continue
    }
    if (!line.startsWith('--ew-')) continue
    let chunk = line
    while (!chunk.includes(';') && i + 1 < lines.length) {
      i += 1
      chunk += ' ' + lines[i].trim()
    }
    const decl = chunk.match(/^(--ew-[a-z0-9-]+)\s*:\s*([\s\S]*?);\s*(?:\/\*\s*([\s\S]*?)\s*\*\/)?/)
    if (!decl) continue
    const note = splitNote(decl[3] ?? pending)
    pending = ''
    rows.push({ name: decl[1], value: decl[2].replace(/\s+/g, ' ').trim(), ...(note ? { note } : {}) })
  }
  return rows
}

const componentVariables = []
for (const dirName of readdirSync(componentsDir).sort()) {
  const dirPath = join(componentsDir, dirName)
  if (!statSync(dirPath).isDirectory()) continue
  const cssFile = join(dirPath, `${dirName}.css`)
  try {
    statSync(cssFile)
  } catch {
    continue
  }
  componentVariables.push(...parseComponentCss(dirName, readFileSync(cssFile, 'utf8')))
}

const globalTokens = parseGlobalTokens(readFileSync(tokensFile, 'utf8'))

const banner = `/**
 * 自动生成，请勿手改。
 * AUTO-GENERATED — do not edit by hand.
 *
 * 来源 / Source: src/styles/tokens.css 与各组件 src/components/<name>/<name>.css 的「可定制变量」区块
 * 重新生成 / Regenerate: node scripts/build-variables.mjs
 */`

const content = `${banner}

export interface VariableNote {
  zh: string
  en: string
}

export interface VariableRow {
  /** 变量名 / Variable name */
  name: string
  /** 默认值 / Default value */
  value: string
  /** 说明 / Description */
  note?: VariableNote
}

export interface VariableGroup {
  /** 组件目录名，也是文档条目 id / Component directory name, also the docs entry id */
  component: string
  /** 变量所在选择器 / Selector declaring the variables */
  selector: string
  vars: VariableRow[]
}

/** 全局设计令牌 / Global design tokens */
export const globalTokens: VariableRow[] = ${JSON.stringify(globalTokens, null, 2)}

/** 组件级可定制变量 / Per-component customizable variables */
export const componentVariables: VariableGroup[] = ${JSON.stringify(componentVariables, null, 2)}
`

writeFileSync(outFile, content, 'utf8')

const varCount = componentVariables.reduce((n, g) => n + g.vars.length, 0)
console.log(
  `variables.generated.ts: ${globalTokens.length} global tokens, ` +
    `${componentVariables.length} component groups / ${varCount} variables`,
)