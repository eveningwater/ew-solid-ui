import { escapeCodeHtml, resolveLanguage } from './language'
import type { CodeHighlighter } from './highlighter'

/**
 * 内置轻量高亮器：同步分词、零第三方依赖，主入口不再强依赖 highlight.js。
 * Built-in lightweight highlighter: synchronous tokenizing with no third-party
 * dependency, so the main entry no longer hard-depends on highlight.js.
 */

const JS_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'export',
  'extends',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'of',
  'return',
  'set',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'try',
  'typeof',
  'var',
  'while',
  'with',
  'yield',
])

const TS_KEYWORDS = new Set([
  ...JS_KEYWORDS,
  'abstract',
  'any',
  'bigint',
  'boolean',
  'declare',
  'enum',
  'implements',
  'infer',
  'interface',
  'is',
  'keyof',
  'namespace',
  'never',
  'number',
  'object',
  'readonly',
  'satisfies',
  'string',
  'symbol',
  'type',
  'undefined',
  'unknown',
  'void',
])

const LITERALS = new Set(['true', 'false', 'null'])

const SHELL_KEYWORDS = new Set([
  'case',
  'do',
  'done',
  'elif',
  'else',
  'esac',
  'exit',
  'export',
  'fi',
  'for',
  'function',
  'if',
  'in',
  'local',
  'return',
  'then',
  'while',
])

const SUPPORTED = new Set([
  'typescript',
  'javascript',
  'json',
  'css',
  'xml',
  'bash',
  'shell',
  'markdown',
])

interface IdentifierContext {
  prevChar: string
  nextChar: string
  atLineStart: boolean
}

interface ScanSpec {
  lineComments?: string[]
  blockComment?: [string, string]
  quotes?: string[]
  variables?: boolean
  quotedKeys?: boolean
  classify: (word: string, context: IdentifierContext) => string | undefined
}

const nextNonSpace = (code: string, index: number): string => {
  let cursor = index
  while (cursor < code.length && /\s/.test(code[cursor])) cursor += 1
  return code[cursor] ?? ''
}

/** 通用扫描器：注释、字符串、数字、标识符交给语言分类函数 / Generic scanner; the language classifier handles identifiers */
const tokenize = (code: string, spec: ScanSpec): string => {
  const lineComments = spec.lineComments ?? []
  const quotes = spec.quotes ?? []
  let html = ''
  let index = 0
  let plainStart = 0

  const flush = (end: number) => {
    if (end > plainStart) html += escapeCodeHtml(code.slice(plainStart, end))
  }

  const take = (className: string, end: number) => {
    flush(index)
    html += `<span class="hljs-${className}">${escapeCodeHtml(code.slice(index, end))}</span>`
    index = end
    plainStart = end
  }

  while (index < code.length) {
    const rest = code.slice(index)
    const lineComment = lineComments.find(marker => rest.startsWith(marker))
    if (lineComment) {
      const end = code.indexOf('\n', index)
      take('comment', end === -1 ? code.length : end)
      continue
    }

    if (spec.blockComment && rest.startsWith(spec.blockComment[0])) {
      const end = code.indexOf(spec.blockComment[1], index + spec.blockComment[0].length)
      take('comment', end === -1 ? code.length : end + spec.blockComment[1].length)
      continue
    }

    const quote = quotes.find(marker => rest.startsWith(marker))
    if (quote) {
      let end = index + quote.length
      while (end < code.length) {
        if (code[end] === '\\') {
          end += 2
          continue
        }
        if (code.startsWith(quote, end)) {
          end += quote.length
          break
        }
        end += 1
      }
      const isKey = spec.quotedKeys === true && nextNonSpace(code, end) === ':'
      take(isKey ? 'attr' : 'string', end)
      continue
    }

    if (spec.variables && rest.startsWith('$')) {
      const variable = /^\$[A-Za-z_]\w*/.exec(rest)
      if (variable) {
        take('variable', index + variable[0].length)
        continue
      }
    }

    if (rest.startsWith('@')) {
      const atRule = /^@[\w-]+/.exec(rest)
      if (atRule) {
        take('keyword', index + atRule[0].length)
        continue
      }
    }

    if (/[0-9]/.test(code[index])) {
      const number = /^\d+(?:\.\d+)?/.exec(rest)
      if (number) {
        take('number', index + number[0].length)
        continue
      }
    }

    if (/[A-Za-z_$]/.test(code[index])) {
      const word = /^[A-Za-z_$][\w$]*/.exec(rest)?.[0] ?? ''
      const lineStart = code.lastIndexOf('\n', index - 1) + 1
      const className = spec.classify(word, {
        prevChar: index === 0 ? '' : code[index - 1],
        nextChar: nextNonSpace(code, index + word.length),
        atLineStart: code.slice(lineStart, index).trim() === '',
      })
      if (className) {
        take(className, index + word.length)
        continue
      }
      index += word.length
      continue
    }

    index += 1
  }

  flush(code.length)
  return html
}

const classifyScript = (word: string, context: IdentifierContext): string | undefined => {
  if (LITERALS.has(word)) return 'literal'
  if (TS_KEYWORDS.has(word)) return 'keyword'
  // 调用位置的非关键字标识符按函数名着色，成员访问（a.b）保持原色
  // Non-keyword identifiers in call position are painted as function names; member access (a.b) stays plain
  if (context.nextChar === '(' && context.prevChar !== '.') return 'title'
  return undefined
}

const classifyShell = (word: string, context: IdentifierContext): string | undefined => {
  if (SHELL_KEYWORDS.has(word)) return 'keyword'
  // 行首首词视为命令，pnpm / cd 这类第三方命令也能着色
  // The first word of a line is treated as a command, so third-party tools such as pnpm / cd are colored too
  if (context.atLineStart) return 'built_in'
  return undefined
}

const classifyCss = (_word: string, context: IdentifierContext): string | undefined => {
  if (context.nextChar === ':') return 'attr'
  if (context.nextChar === '{' || context.nextChar === ',') return 'selector-tag'
  return undefined
}

const classifyJson = (word: string, context: IdentifierContext): string | undefined => {
  if (LITERALS.has(word)) return 'literal'
  if (context.nextChar === ':') return 'attr'
  return undefined
}

/** 未标注语言时的轻量探测，只覆盖内置语言 / Lightweight detection for built-in languages when no language is given */
const detectLanguage = (code: string): string => {
  const source = code.trim()
  if (!source) return 'plaintext'
  if (/^[[{]/.test(source) && /"[^"\n]+"\s*:/.test(source)) return 'json'
  if (/^#{1,6}\s/m.test(source) && /^(\s*[-*+]|\s*\d+\.)\s|\[[^\]]+\]\([^)]+\)|```/m.test(source)) {
    return 'markdown'
  }
  if (/(^|\n)\s*(pnpm|npm|yarn|bun|cd|ls|git|node|curl|echo)\b/.test(source)) return 'bash'
  if (/(^|\n)\s*#!\/.*\b(sh|bash)\b/.test(source)) return 'bash'
  if (/\b(interface|enum)\s+\w+|\btype\s+\w+\s*=|\b\w+:\s*(string|number|boolean|unknown)\b/.test(source)) {
    return 'typescript'
  }
  if (/\b(import|export|const|let|function|class|return|=>)\b/.test(source)) return 'javascript'
  if (/[.#][\w-]+\s*\{[^}]*:/.test(source) || /^@media\b/m.test(source)) return 'css'
  if (/^</.test(source)) return 'xml'
  return 'plaintext'
}

const SCRIPT_SPEC: ScanSpec = {
  lineComments: ['//'],
  blockComment: ['/*', '*/'],
  quotes: ["'", '"', '`'],
  classify: classifyScript,
}

const CSS_SPEC: ScanSpec = {
  lineComments: ['//'],
  blockComment: ['/*', '*/'],
  quotes: ["'", '"'],
  classify: classifyCss,
}

const SHELL_SPEC: ScanSpec = {
  lineComments: ['#'],
  quotes: ["'", '"'],
  variables: true,
  classify: classifyShell,
}

const JSON_SPEC: ScanSpec = {
  lineComments: ['//'],
  quotes: ['"'],
  quotedKeys: true,
  classify: classifyJson,
}

const highlightMarkup = (code: string): string => {
  const tagPattern =
    /<!--[\s\S]*?-->|<\/?[A-Za-z][\w:-]*(?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g
  let html = ''
  let last = 0
  let match: RegExpExecArray | null
  while ((match = tagPattern.exec(code))) {
    html += escapeCodeHtml(code.slice(last, match.index))
    html += renderTag(match[0])
    last = match.index + match[0].length
  }
  html += escapeCodeHtml(code.slice(last))
  return html
}

const renderTag = (tag: string): string => {
  if (tag.startsWith('<!--')) return `<span class="hljs-comment">${escapeCodeHtml(tag)}</span>`
  const open = tag.startsWith('</') ? '</' : '<'
  const name = tag.slice(open.length).match(/^[A-Za-z][\w:-]*/)?.[0] ?? ''
  const close = tag.endsWith('/>') ? '/>' : '>'
  const body = tag.slice(open.length + name.length, tag.length - close.length)
  const attrs = body.replace(
    /([\w:-]+)(\s*=\s*)?("[^"]*"|'[^']*'|[^\s>]+)?/g,
    (_all, attr: string, equals: string | undefined, value: string | undefined) =>
      `<span class="hljs-attr">${escapeCodeHtml(attr)}</span>${equals ?? ''}${
        value ? `<span class="hljs-string">${escapeCodeHtml(value)}</span>` : ''
      }`,
  )
  return `<span class="hljs-tag">${escapeCodeHtml(open)}<span class="hljs-name">${escapeCodeHtml(name)}</span>${attrs}${escapeCodeHtml(close)}</span>`
}

const highlightMarkdown = (code: string): string =>
  code
    .split('\n')
    .map(line => {
      if (/^\s*```/.test(line)) return `<span class="hljs-meta">${escapeCodeHtml(line)}</span>`
      if (/^#{1,6}\s/.test(line)) return `<span class="hljs-section">${escapeCodeHtml(line)}</span>`
      if (/^\s*>/.test(line)) return `<span class="hljs-quote">${escapeCodeHtml(line)}</span>`
      const escaped = escapeCodeHtml(line)
      if (/^\s*([-*+]|\d+\.)\s/.test(line)) {
        return escaped.replace(/^(\s*(?:[-*+]|\d+\.))/, '<span class="hljs-bullet">$1</span>')
      }
      return escaped
        .replace(/`[^`]*`/g, '<span class="hljs-string">$&</span>')
        .replace(/\[[^\]]*\]\([^)]*\)/g, '<span class="hljs-link">$&</span>')
    })
    .join('\n')

const highlightByLanguage = (code: string, language: string): string => {
  switch (language) {
    case 'typescript':
    case 'javascript':
      return tokenize(code, SCRIPT_SPEC)
    case 'json':
      return tokenize(code, JSON_SPEC)
    case 'css':
      return tokenize(code, CSS_SPEC)
    case 'bash':
    case 'shell':
      return tokenize(code, SHELL_SPEC)
    case 'xml':
      return highlightMarkup(code)
    case 'markdown':
      return highlightMarkdown(code)
    default:
      return escapeCodeHtml(code)
  }
}

/** 内置默认高亮器，保持同步契约以兼容 SSR / The built-in default highlighter keeps the synchronous contract for SSR */
export const lightweightHighlighter: CodeHighlighter = {
  id: 'ew',
  name: 'Built-in lightweight highlighter',
  supports(language) {
    return SUPPORTED.has(resolveLanguage(language))
  },
  highlight(code, language) {
    const resolved = language ? resolveLanguage(language) : detectLanguage(code)
    if (!SUPPORTED.has(resolved)) {
      return { html: escapeCodeHtml(code), language: resolved || 'plaintext' }
    }
    return { html: highlightByLanguage(code, resolved), language: resolved }
  },
}