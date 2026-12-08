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

/** 转义源码里的 HTML 特殊字符 / Escape HTML-special characters in source code */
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

/** 别名解析：ts → typescript、html → xml / Resolve aliases such as ts → typescript */
export const resolveLanguage = (language: string): string =>
  aliasMap[language.toLowerCase()] ?? language.toLowerCase()

/** 注册语言别名，例如 markdown 页面的 mdx / Register a language alias such as mdx for markdown */
export const registerCodeLanguageAlias = (alias: string, language: string): void => {
  aliasMap[alias.toLowerCase()] = language.toLowerCase()
}