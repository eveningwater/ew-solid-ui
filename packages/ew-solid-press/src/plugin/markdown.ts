import MarkdownIt from 'markdown-it'
import { createHighlighter, type Highlighter } from 'shiki'
import type { DocBlock, DocsPlugin, MarkdownConfig, TocItem } from '../types'
import { createSlugger } from '../slug'
import { applyMath } from './math'
import { sortPlugins } from './plugins'

export type { DocBlock, TocItem } from '../types'

interface MdToken {
  type: string
  tag: string
  nesting: number
  content: string
  info: string
  markup: string
  attrs?: [string, string][]
  map?: [number, number]
  attrGet: (name: string) => string | null
  attrSet: (name: string, value: string) => void
  attrJoin: (name: string, value: string) => void
}

export interface CompiledMarkdown {
  code: string
  toc: TocItem[]
  title?: string
  blocks: DocBlock[]
}

interface ContainerEnv {
  __ewContainerStack?: boolean[]
}

/**
 * 容器标题输出为真实 DOM，::: details 输出原生 <details>/<summary>，
 * 使用方不再需要自己覆写 renderer。
 * Containers render their title as real DOM; ::: details becomes native <details>/<summary>,
 * so sites no longer have to override the renderer themselves.
 */
const containerRenderer = (md: MarkdownIt): void => {
  md.renderer.rules.container_open = (tokens, idx, _options, env) => {
    const token = tokens[idx]
    const className = token.attrGet('class') ?? 'custom-block'
    const title = token.attrGet('data-title') ?? ''
    const isDetails = className.split(/\s+/).includes('details')
    const stack = ((env as ContainerEnv).__ewContainerStack ??= [])
    stack.push(isDetails)
    const classAttr = ` class="${md.utils.escapeHtml(className)}"`
    if (isDetails) {
      return `<details${classAttr}><summary class="custom-block-title">${md.utils.escapeHtml(
        title || '详情',
      )}</summary>\n`
    }
    const heading = title
      ? `<p class="custom-block-title">${md.utils.escapeHtml(title)}</p>`
      : ''
    return `<div${classAttr}>${heading}\n`
  }
  md.renderer.rules.container_close = (_tokens, _idx, _options, env) => {
    const stack = (env as ContainerEnv).__ewContainerStack
    const isDetails = stack?.length ? stack.pop() : false
    return isDetails ? '</details>\n' : '</div>\n'
  }
}

/** 语义容器：::: tip / warning / danger / details */
const containerPlugin = (md: MarkdownIt, names: string[]): void => {
  md.block.ruler.before('fence', 'ew_container', (state, startLine, endLine, silent) => {
    let pos = state.bMarks[startLine] + state.tShift[startLine]
    let max = state.eMarks[startLine]
    if (state.sCount[startLine] - state.blkIndent >= 4) return false
    if (state.src.charCodeAt(pos) !== 0x3a) return false

    let markerCount = 0
    while (pos + markerCount < max && state.src.charCodeAt(pos + markerCount) === 0x3a) markerCount++
    if (markerCount < 3) return false

    const params = state.src.slice(pos + markerCount, max).trim()
    const [name, ...title] = params.split(/\s+/)
    if (!names.includes(name)) return false
    if (silent) return true

    let nextLine = startLine
    let autoClosed = false
    for (;;) {
      nextLine++
      if (nextLine >= endLine) break
      pos = state.bMarks[nextLine] + state.tShift[nextLine]
      max = state.eMarks[nextLine]
      if (pos < max && state.sCount[nextLine] < state.blkIndent) break
      if (state.src.charCodeAt(pos) !== 0x3a) continue
      let closeCount = 0
      while (pos + closeCount < max && state.src.charCodeAt(pos + closeCount) === 0x3a) closeCount++
      if (closeCount >= 3 && state.src.slice(pos + closeCount, max).trim() === '') {
        autoClosed = true
        break
      }
    }

    const token = state.push('container_open', 'div', 1) as unknown as MdToken
    token.attrJoin('class', `custom-block ${name}`)
    if (title.length) token.attrSet('data-title', title.join(' '))
    token.markup = ':'.repeat(markerCount)
    token.map = [startLine, nextLine]
    state.md.block.tokenize(state, startLine + 1, nextLine)
    const close = state.push('container_close', 'div', -1) as unknown as MdToken
    close.markup = token.markup
    state.line = nextLine + (autoClosed ? 1 : 0)
    return true
  })
  containerRenderer(md)
}

const headingPlugin = (md: MarkdownIt, toc: TocItem[], levels: [number, number]): void => {
  const slug = createSlugger()
  md.core.ruler.push('ew_heading_ids', state => {
    for (let index = 0; index < state.tokens.length; index++) {
      const token = state.tokens[index] as unknown as MdToken
      if (token.type !== 'heading_open') continue
      const inline = state.tokens[index + 1] as unknown as MdToken | undefined
      const text = (inline?.content ?? '').replace(/\s+/g, ' ').trim()
      const level = Number(token.tag.slice(1))
      const id = slug(text, toc.length)
      token.attrSet('id', id)
      if (level >= levels[0] && level <= levels[1]) {
        toc.push({ id, level, text: text.replace(/[*_`]/g, '') })
      }
    }
  })
}

const createMarkdown = async (
  config: MarkdownConfig,
  toc: TocItem[],
  plugins: DocsPlugin[] = [],
): Promise<MarkdownIt> => {
  const md = new MarkdownIt({ html: true, linkify: true })
  containerPlugin(md, config.containers ?? [])
  headingPlugin(md, toc, [2, 4])
  if (config.math) await applyMath(md)
  // 插件最后注册，保证可以覆盖内置规则
  for (const plugin of sortPlugins(plugins)) plugin.markdownIt?.(md)
  return md
}

let highlighterPromise: Promise<Highlighter> | null = null
let highlighterKey = ''

const getHighlighter = async (theme: { light: string; dark: string }): Promise<Highlighter> => {
  const key = `${theme.light}|${theme.dark}`
  if (!highlighterPromise || highlighterKey !== key) {
    highlighterKey = key
    highlighterPromise = createHighlighter({
      themes: [theme.light, theme.dark] as never,
      langs: ['text', 'ts', 'tsx', 'js', 'jsx', 'json', 'bash', 'shell', 'css', 'html', 'md', 'diff', 'yaml'],
    })
  }
  return highlighterPromise
}

/** 构建期高亮：Markdown 代码块与示例源码共用，inline 用于嵌进已有的 <code> 里 */
export const highlightCode = async (
  code: string,
  lang: string,
  theme: { light: string; dark: string },
  inline = false,
): Promise<string> => {
  const highlighter = await getHighlighter(theme)
  const loaded = highlighter.getLoadedLanguages() as string[]
  const safeLang = loaded.includes(lang) ? lang : 'text'
  if (!loaded.includes(safeLang)) {
    return inline
      ? `<code class="shiki">${escapeHtml(code)}</code>`
      : `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`
  }
  return highlighter.codeToHtml(code, {
    lang: safeLang,
    themes: { light: theme.light, dark: theme.dark },
    defaultColor: false,
    ...(inline ? { structure: 'inline' as const } : {}),
  })
}

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 按嵌套深度把 token 切成块，便于逐块生成 h() 调用 */
const groupBlocks = (tokens: MdToken[]): MdToken[][] => {
  const blocks: MdToken[][] = []
  let depth = 0
  let current: MdToken[] = []
  for (const token of tokens) {
    current.push(token)
    if (token.nesting === 1) depth++
    else if (token.nesting === -1) depth--
    if (depth === 0) {
      blocks.push(current)
      current = []
    }
  }
  if (current.length) blocks.push(current)
  return blocks
}

const DEMO_LINE = /^[ \t]*<Demo\b([^>]*?)\/?>[ \t]*$/gm
const DEMO_BLOCK = /^<div\s+data-ew-demo="([^"]*)"([^>]*)>/

const parseDemoAttrs = (raw: string): Record<string, string> => {
  const attrs: Record<string, string> = {}
  for (const match of raw.matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)) attrs[match[1]] = match[2]
  return attrs
}

/** 把 <Demo /> 转成 div 块，确保 markdown-it 按 html_block 处理 */
const normalizeDemoTags = (source: string): string =>
  source.replace(DEMO_LINE, (_match, rawAttrs: string) => {
    const attrs = parseDemoAttrs(rawAttrs)
    const encode = (value?: string): string => (value ?? '').replace(/"/g, '&quot;')
    return `<div data-ew-demo="${encode(attrs.name)}" data-title="${encode(attrs.title)}" data-since="${encode(attrs.since)}"></div>`
  })

/**
 * 把 Markdown 编译成 Solid 模块：
 * 普通块通过 innerHTML 注入，代码块交给 shiki，<Demo /> 编译成组件调用。
 */
export const compileMarkdown = async (
  source: string,
  config: MarkdownConfig,
  options: { file: string; plugins?: DocsPlugin[] },
): Promise<CompiledMarkdown> => {
  const toc: TocItem[] = []
  const md = await createMarkdown(config, toc, options.plugins)
  const env: Record<string, unknown> = { file: options.file }
  const tokens = md.parse(normalizeDemoTags(source), env) as unknown as MdToken[]
  const blocks = groupBlocks(tokens)
  const output: DocBlock[] = []

  for (const block of blocks) {
    const first = block[0]

    if (first.type === 'fence' || first.type === 'code_block') {
      const lang = first.type === 'fence' && first.info ? first.info.trim().split(/\s+/)[0] : 'text'
      const html = await highlightCode(first.content, lang || 'text', {
        light: config.theme?.light ?? 'github-light',
        dark: config.theme?.dark ?? 'github-dark',
      })
      output.push({ type: 'code', html })
      continue
    }

    if (first.type === 'html_block') {
      const trimmed = first.content.trim()
      const demoMatch = trimmed.match(DEMO_BLOCK)
      if (demoMatch) {
        const attrs = parseDemoAttrs(demoMatch[2])
        output.push({
          type: 'demo',
          name: demoMatch[1],
          title: attrs['data-title'] || undefined,
          since: attrs['data-since'] || undefined,
        })
        continue
      }
      output.push({ type: 'html', html: trimmed })
      continue
    }

    const html = md.renderer.render(block as never, md.options, env)
    output.push({ type: 'html', html })
  }

  const code = [
    `export const toc = ${JSON.stringify(toc)}`,
    `export const blocks = ${JSON.stringify(output)}`,
  ].join('\n')

  return { code, toc, blocks: output }
}