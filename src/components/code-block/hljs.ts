import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import markdown from 'highlight.js/lib/languages/markdown'
import { escapeCodeHtml, resolveLanguage } from './language'
import type { CodeHighlighter } from './highlighter'

/**
 * highlight.js 可选高亮器：从 `ew-solid-ui/components/code-block/hljs` 引入，
 * 主入口不会带上 highlight.js 依赖。
 * Optional highlight.js highlighter imported from
 * `ew-solid-ui/components/code-block/hljs`; the main entry stays free of it.
 */

/**
 * bash 只识别内置命令，pnpm / npm 这类第三方命令会保持纯文本；
 * 在 bash 语法上补一条「行首命令」规则，让命令行与目录树的首词也能着色。
 * bash only knows built-ins, so third-party commands like pnpm stay plain;
 * this adds a line-start command rule so the first word of a command line gets colored.
 */
const shell = (instance: typeof hljs) => {
  const base = bash(instance)
  return {
    ...base,
    name: 'Shell',
    contains: [
      { className: 'built_in', begin: /(^|\n|\$ )\s*[A-Za-z0-9_./-]+/ },
      ...(base.contains ?? []),
    ],
  }
}

/** 常用语言只注册一次，避免每个实例重复注册 / Built-in languages are registered once */
let registered = false

const registerBuiltInLanguages = () => {
  if (registered) return
  registered = true
  hljs.registerLanguage('typescript', typescript)
  hljs.registerLanguage('javascript', javascript)
  hljs.registerLanguage('css', css)
  hljs.registerLanguage('xml', xml)
  hljs.registerLanguage('json', json)
  hljs.registerLanguage('bash', shell)
  hljs.registerLanguage('shell', shell)
  hljs.registerLanguage('markdown', markdown)
}

/** 扩展 highlight.js 语言，传入 highlight.js 的语言定义即可 / Extend highlight.js with its language definitions */
export const registerCodeLanguages = (languages: Record<string, unknown>): void => {
  registerBuiltInLanguages()
  for (const [name, definition] of Object.entries(languages)) {
    hljs.registerLanguage(name, definition as Parameters<typeof hljs.registerLanguage>[1])
  }
}

/**
 * highlight.js 高亮器，未显式传 language 时走 highlightAuto。
 * highlight.js highlighter; without an explicit language it falls back to highlightAuto.
 */
export const highlightJsHighlighter: CodeHighlighter = {
  id: 'hljs',
  name: 'highlight.js',
  supports(language) {
    registerBuiltInLanguages()
    return Boolean(hljs.getLanguage(resolveLanguage(language)))
  },
  highlight(code, language) {
    registerBuiltInLanguages()
    if (!language) {
      const result = hljs.highlightAuto(code)
      return { html: result.value, language: result.language }
    }
    const lang = resolveLanguage(language)
    if (!hljs.getLanguage(lang)) return { html: escapeCodeHtml(code), language }
    return {
      html: hljs.highlight(code, { language: lang, ignoreIllegals: true }).value,
      language: lang,
    }
  },
  register(languages) {
    registerCodeLanguages(languages)
  },
}