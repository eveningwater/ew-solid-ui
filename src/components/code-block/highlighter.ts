import { createSignal } from 'solid-js'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import markdown from 'highlight.js/lib/languages/markdown'

/** 高亮结果：html 交给 <code> 的 innerHTML，language 用于自动检测后的标题与调试 */
export interface CodeHighlightResult {
  html: string
  /** 实际使用的语言，未指定且高亮器支持自动检测时由高亮器返回 */
  language?: string
}

/**
 * 代码高亮器契约：默认实现是 highlight.js，也可以接入 Prism 或自研实现。
 * Code highlighter contract: highlight.js is the default implementation;
 * Prism or a custom implementation can be plugged in as well.
 */
export interface CodeHighlighter {
  /** 稳定的标识，用于 data-highlighter 与样式类名，例如 hljs / prism */
  id: string
  /** 展示名，用于调试 */
  name: string
  /** 是否支持某个语言 */
  supports(language: string): boolean
  /** 同步高亮，保证 SSR 与客户端输出一致 */
  highlight(code: string, language?: string): CodeHighlightResult
  /** 可选：批量注册语言定义 */
  register?(languages: Record<string, unknown>): void
}

/** 语言别名 → 标准名 / Language alias → canonical name */
const ALIAS: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  html: 'xml',
  vue: 'xml',
  svg: 'xml',
  md: 'markdown',
  sh: 'shell',
  shell: 'shell',
}

const aliasMap: Record<string, string> = { ...ALIAS }

export const escapeCodeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, char => {
    switch (char) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      default:
        return '&#39;'
    }
  })

const resolveLanguage = (language: string): string =>
  aliasMap[language] ?? language.toLowerCase()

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

/** 注册语言别名，例如 markdown 页面的 mdx / Register a language alias such as mdx for markdown */
export const registerCodeLanguageAlias = (alias: string, language: string): void => {
  aliasMap[alias.toLowerCase()] = language.toLowerCase()
}

/**
 * 默认高亮器：highlight.js。
 * 未显式传 language 时走 highlightAuto，语言不再固定。
 * Default highlighter: highlight.js. Without an explicit language it falls back
 * to highlightAuto, so the language is no longer fixed.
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

/** Prism 最小接口，直接传项目里已引入的 Prism 实例即可 / Minimal Prism surface; pass your existing Prism instance */
export interface PrismLike {
  languages: Record<string, any>
  highlight(code: string, grammar: any, language: string): string
}

/**
 * 把 Prism 接入 CodeBlock；Prism 本身不提供自动检测，未指定语言时按纯文本输出。
 * Plug Prism into CodeBlock; Prism has no auto-detection, so omitting the
 * language falls back to plain text.
 */
export const createPrismHighlighter = (prism: PrismLike): CodeHighlighter => {
  const grammarOf = (language: string): unknown => {
    const lang = resolveLanguage(language)
    return prism.languages[lang] ?? prism.languages[language.toLowerCase()]
  }
  return {
    id: 'prism',
    name: 'Prism',
    supports(language) {
      return Boolean(grammarOf(language))
    },
    highlight(code, language) {
      if (!language) return { html: escapeCodeHtml(code), language: 'plaintext' }
      const lang = resolveLanguage(language)
      const grammar = grammarOf(language)
      if (!grammar) return { html: escapeCodeHtml(code), language: lang }
      return { html: prism.highlight(code, grammar, lang), language: lang }
    },
  }
}

const [currentHighlighter, setCurrentHighlighter] = createSignal<CodeHighlighter>(highlightJsHighlighter)

/** 当前默认高亮器（响应式），CodeBlock 未传 highlighter 时使用 */
export const defaultCodeHighlighter = currentHighlighter

/** 全局切换默认高亮器，例如 setDefaultCodeHighlighter(createPrismHighlighter(Prism)) */
export const setDefaultCodeHighlighter = (highlighter: CodeHighlighter): void => {
  setCurrentHighlighter(highlighter)
}