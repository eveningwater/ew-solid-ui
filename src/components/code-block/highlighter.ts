import { createSignal } from 'solid-js'
import { escapeCodeHtml, registerCodeLanguageAlias, resolveLanguage } from './language'
import { lightweightHighlighter } from './lightweight'

export { escapeCodeHtml, registerCodeLanguageAlias }

/** 高亮结果：html 交给 <code> 的 innerHTML，language 用于自动检测后的标题与调试 */
export interface CodeHighlightResult {
  html: string
  /** 实际使用的语言，未指定且高亮器支持自动检测时由高亮器返回 */
  language?: string
}

/**
 * 代码高亮器契约：默认实现是内置轻量高亮器，也可以接入 highlight.js、Prism 或自研实现。
 * Code highlighter contract: the built-in lightweight highlighter is the default;
 * highlight.js, Prism or a custom implementation can be plugged in as well.
 */
export interface CodeHighlighter {
  /** 稳定的标识，用于 data-highlighter 与样式类名，例如 ew / hljs / prism */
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

const [currentHighlighter, setCurrentHighlighter] = createSignal<CodeHighlighter>(lightweightHighlighter)

/** 当前默认高亮器（响应式），CodeBlock 未传 highlighter 时使用 */
export const defaultCodeHighlighter = currentHighlighter

/** 全局切换默认高亮器，例如 setDefaultCodeHighlighter(createPrismHighlighter(Prism)) */
export const setDefaultCodeHighlighter = (highlighter: CodeHighlighter): void => {
  setCurrentHighlighter(highlighter)
}