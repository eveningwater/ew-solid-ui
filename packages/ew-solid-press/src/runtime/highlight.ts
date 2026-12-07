/** 源码高亮器：接收原始代码，返回可直接写入 innerHTML 的 HTML */
export type CodeHighlighter = (code: string, language?: string) => string

let highlighter: CodeHighlighter | null = null

/**
 * 注册组件页源码高亮器。运行时本身不内置高亮依赖，
 * 需要 highlight.js / Prism 这类效果时由站点或主题自行安装并注册。
 * Register a component page source highlighter. The runtime ships no highlighter of its own;
 * sites or themes install and register highlight.js / Prism themselves.
 */
export const setCodeHighlighter = (next: CodeHighlighter | null): void => {
  highlighter = next
}

export const getCodeHighlighter = (): CodeHighlighter | null => highlighter

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 未注册高亮器或高亮抛错时退回转义后的纯文本 */
export const highlightInline = (code: string, language?: string): string => {
  if (!highlighter) return escapeHtml(code)
  try {
    return highlighter(code, language)
  } catch {
    return escapeHtml(code)
  }
}