import type MarkdownIt from 'markdown-it'
import type StateBlock from 'markdown-it/lib/rules_block/state_block.mjs'
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs'

/** katex 的最小结构，避免把 katex 变成编译期类型依赖 / Minimal katex shape so katex never becomes a type dependency */
export interface KatexLike {
  renderToString(tex: string, options?: Record<string, unknown>): string
}

const dynamicImport = (specifier: string): Promise<any> =>
  import(/* @vite-ignore */ specifier)

/**
 * 块级公式：$$ ... $$，支持单行与跨行。
 * Block math: $$ ... $$, both single-line and multi-line.
 */
function mathBlock(state: StateBlock, startLine: number, endLine: number, silent: boolean): boolean {
  const start = state.bMarks[startLine] + state.tShift[startLine]
  const max = state.eMarks[startLine]
  if (start + 2 > max) return false
  if (state.src.slice(start, start + 2) !== '$$') return false
  if (silent) return true

  let nextLine = startLine + 1
  let content = state.src.slice(start + 2, max).trim()
  let closed = content.endsWith('$$')
  if (closed) content = content.slice(0, -2).trim()

  while (!closed && nextLine < endLine) {
    const lineStart = state.bMarks[nextLine] + state.tShift[nextLine]
    const lineEnd = state.eMarks[nextLine]
    const line = state.src.slice(lineStart, lineEnd)
    if (line.trim().endsWith('$$')) {
      content += '\n' + line.trim().slice(0, -2)
      closed = true
      nextLine += 1
      break
    }
    content += '\n' + line
    nextLine += 1
  }
  if (!closed) return false

  const token = state.push('math_block', 'math', 0)
  token.block = true
  token.content = content.trim()
  token.map = [startLine, nextLine]
  token.markup = '$$'
  state.line = nextLine
  return true
}

/**
 * 行内公式：$ ... $。开符号后与闭符号前不能是空白，转义的 \$ 不作为闭符号。
 * Inline math: $ ... $. No whitespace right after the opener or before the closer; escaped \$ is ignored.
 */
function mathInline(state: StateInline, silent: boolean): boolean {
  const start = state.pos
  if (state.src[start] !== '$' || state.src[start + 1] === '$') return false
  if (/\s/.test(state.src[start + 1] || '')) return false
  let pos = start + 1
  while (pos < state.posMax) {
    if (state.src[pos] === '$' && state.src[pos - 1] !== '\\') break
    pos += 1
  }
  if (pos >= state.posMax) return false
  if (/\s/.test(state.src[pos - 1] || '')) return false
  const content = state.src.slice(start + 1, pos).trim()
  if (!content) return false
  if (!silent) {
    const token = state.push('math_inline', 'math', 0)
    token.content = content
    token.markup = '$'
  }
  state.pos = pos + 1
  return true
}

/** 用已加载的 katex 注册解析与渲染规则 / Register parsing and rendering rules with a loaded katex */
export function installMath(md: MarkdownIt, katex: KatexLike): void {
  md.inline.ruler.after('backticks', 'math_inline', mathInline)
  md.block.ruler.after('blockquote', 'math_block', mathBlock, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  })
  md.renderer.rules.math_inline = (tokens, idx) =>
    katex.renderToString(tokens[idx].content, {
      displayMode: false,
      throwOnError: false,
      strict: false,
    })
  md.renderer.rules.math_block = (tokens, idx) =>
    `<div class="math math-display">${katex.renderToString(tokens[idx].content, {
      displayMode: true,
      throwOnError: false,
      strict: false,
    })}</div>`
}

/**
 * markdown.math 开关：只在开启时动态 import katex，katex 是可选 peer，不拖累未使用公式的站点。
 * markdown.math: import katex only when enabled; katex is an optional peer for sites that do not use math.
 */
export async function applyMath(md: MarkdownIt): Promise<void> {
  let katex: KatexLike
  try {
    const module = await dynamicImport('katex')
    katex = module.default ?? module
  } catch (error) {
    throw new Error(
      `[ew-solid-press] markdown.math requires katex. Install it with "pnpm add katex". ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
  }
  installMath(md, katex)
}