import { For, createMemo, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber, isString } from '@ew-color-picker/utils'
import { lexer, type Token, type Tokens } from 'marked'
import { cn } from '../../utils/cn'

/** 可被替换的渲染器集合：入参是已经解析好的纯数据，返回任意 JSX / Replaceable renderer set: props are already-parsed plain data and any JSX may be returned */
export interface MarkdownComponents {
  heading?: (props: { depth: number; children: JSX.Element }) => JSX.Element
  paragraph?: (props: { children: JSX.Element }) => JSX.Element
  list?: (props: { ordered: boolean; start: number; children: JSX.Element }) => JSX.Element
  listItem?: (props: { children: JSX.Element; task: boolean; checked: boolean }) => JSX.Element
  /** 围栏代码块：可换成 CodeBlock 做高亮 / Fenced code block: replace with CodeBlock for highlighting */
  code?: (props: { code: string; lang?: string }) => JSX.Element
  inlineCode?: (props: { code: string }) => JSX.Element
  blockquote?: (props: { children: JSX.Element }) => JSX.Element
  hr?: () => JSX.Element
  table?: (props: { header: JSX.Element; body: JSX.Element }) => JSX.Element
  link?: (props: { href: string; title?: string; children: JSX.Element }) => JSX.Element
  /** 图片：可换成 EWImage 接入大图预览 / 画廊 / Image: replace with EWImage to get full-size preview and gallery support */
  image?: (props: { src: string; alt?: string; title?: string }) => JSX.Element
  strong?: (props: { children: JSX.Element }) => JSX.Element
  em?: (props: { children: JSX.Element }) => JSX.Element
  del?: (props: { children: JSX.Element }) => JSX.Element
  /** 行内数学：$...$ 或 \(...\)，value 为去掉定界符后的原文 / Inline math: $...$ or \(...\); value excludes delimiters */
  mathInline?: (props: { value: string }) => JSX.Element
  /** 块级数学：$$...$$ 或 \[...\]，value 为去掉定界符后的原文 / Block math: $$...$$ or \[...\]; value excludes delimiters */
  mathBlock?: (props: { value: string }) => JSX.Element
  /** 引用标记：[1]、[^1] 或 【1】，index 为其中的数字 / Citation marker: [1], [^1] or 【1】; index is the number inside */
  citation?: (props: { index: number }) => JSX.Element
}

export interface MarkdownProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Markdown 源文本 / Markdown source text */
  content: string
  /** 覆盖默认渲染，例如图片换成 EWImage、代码块换成 CodeBlock / Override default rendering, e.g. EWImage for images or CodeBlock for code blocks */
  components?: MarkdownComponents
  /** 允许原始 HTML 直接插入（默认按纯文本展示） / Allow raw HTML to be inserted (shown as plain text by default) */
  allowHtml?: boolean
  /** 单个换行也渲染成 <br> / Render a single newline as <br> */
  breaks?: boolean
  class?: string
}

type InlinePiece = string | { kind: 'math'; value: string } | { kind: 'citation'; index: number }

/** 块级数学占位符，避免 marked 把 $$...$$ 拆成普通段落 / Placeholder for block math so marked does not split $$...$$ into paragraphs */
const BLOCK_MATH_PLACEHOLDER = (index: number) => `EWMATHBLOCK${index}END`

const BLOCK_MATH_PATTERN = /^EWMATHBLOCK(\d+)END$/

/**
 * 在词法分析前摘出块级数学，跳过围栏代码块。
 * Extract block math before tokenizing, skipping fenced code blocks.
 */
function extractBlockMath(source: string, enabled: boolean): { source: string; blocks: string[] } {
  if (!enabled) return { source, blocks: [] }

  const lines = source.split('\n')
  const output: string[] = []
  const blocks: string[] = []
  let fence: string | null = null
  let index = 0

  while (index < lines.length) {
    const line = lines[index]
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line)

    if (fence) {
      if (fenceMatch && line.trimStart().startsWith(fence)) fence = null
      output.push(line)
      index += 1
      continue
    }

    if (fenceMatch) {
      fence = fenceMatch[1]
      output.push(line)
      index += 1
      continue
    }

    const trimmed = line.trim()
    const opener = trimmed.startsWith('$$') ? '$$' : trimmed.startsWith('\\[') ? '\\]' : null
    if (opener) {
      const close = opener
      const body: string[] = []
      const first = trimmed.slice(opener.length)
      let cursor = index
      let tail = ''
      let closed = false

      while (cursor < lines.length) {
        const current = cursor === index ? first : lines[cursor]
        const at = current.indexOf(close)
        if (at !== -1) {
          body.push(current.slice(0, at))
          tail = current.slice(at + close.length).trim()
          closed = true
          break
        }
        body.push(current)
        cursor += 1
      }

      if (closed) {
        output.push('', BLOCK_MATH_PLACEHOLDER(blocks.length), '')
        blocks.push(body.join('\n').trim())
        if (tail) {
          output.push(tail)
          output.push('')
        }
        index = cursor + 1
        continue
      }
    }

    output.push(line)
    index += 1
  }

  return { source: output.join('\n'), blocks }
}

const INLINE_MATH_PLACEHOLDER = (index: number) => `EWMATHINLINE${index}END`

const INLINE_MATH_PATTERN = /EWMATHINLINE(\d+)END/g

/** 从起始 $ 之后找到合法的结束 $ / Find a valid closing $ after the opening one */
function findDollarEnd(text: string, start: number): number {
  for (let index = start; index < text.length; index += 1) {
    if (text[index] === '\\') {
      index += 1
      continue
    }
    if (text[index] === '$') {
      if (/\s/.test(text[index - 1] ?? '')) return -1
      if (/\d/.test(text[index + 1] ?? '')) return -1
      return index
    }
  }
  return -1
}

/** 逐行替换行内数学，跳过行内代码 / Replace inline math line by line, skipping inline code spans */
function replaceInlineMath(line: string, values: string[]): string {
  let result = ''
  let index = 0

  while (index < line.length) {
    const char = line[index]

    if (char === '\\' && line[index + 1] === '$') {
      result += '\\$'
      index += 2
      continue
    }

    if (char === '`') {
      let run = 1
      while (line[index + run] === '`') run += 1
      const close = line.indexOf('`'.repeat(run), index + run)
      if (close !== -1) {
        result += line.slice(index, close + run)
        index = close + run
        continue
      }
    }

    if (char === '$' && line[index + 1] !== '$') {
      const next = line[index + 1]
      if (next && !/\s/.test(next)) {
        const end = findDollarEnd(line, index + 1)
        if (end !== -1) {
          result += INLINE_MATH_PLACEHOLDER(values.length)
          values.push(line.slice(index + 1, end))
          index = end + 1
          continue
        }
      }
    }

    if (char === '\\' && line[index + 1] === '(') {
      const end = line.indexOf('\\)', index + 2)
      if (end !== -1) {
        result += INLINE_MATH_PLACEHOLDER(values.length)
        values.push(line.slice(index + 2, end))
        index = end + 2
        continue
      }
    }

    result += char
    index += 1
  }

  return result
}

/** 在词法分析前摘出行内数学，跳过围栏代码块 / Extract inline math before tokenizing, skipping fenced code blocks */
function extractInlineMath(source: string, enabled: boolean): { source: string; values: string[] } {
  if (!enabled) return { source, values: [] }

  const lines = source.split('\n')
  const output: string[] = []
  const values: string[] = []
  let fence: string | null = null

  for (const line of lines) {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line)

    if (fence) {
      if (fenceMatch && line.trimStart().startsWith(fence)) fence = null
      output.push(line)
      continue
    }

    if (fenceMatch) {
      fence = fenceMatch[1]
      output.push(line)
      continue
    }

    output.push(replaceInlineMath(line, values))
  }

  return { source: output.join('\n'), values }
}

/** 把文本切成普通文本与引用标记 / Split text into plain text and citations */
function splitCitations(text: string): InlinePiece[] {
  const pieces: InlinePiece[] = []
  let buffer = ''
  let index = 0

  const flush = () => {
    if (buffer) {
      pieces.push(buffer)
      buffer = ''
    }
  }

  while (index < text.length) {
    const char = text[index]

    if (char === '[') {
      const matched = /^\[\^?(\d+)\](?!\()/.exec(text.slice(index))
      if (matched) {
        flush()
        pieces.push({ kind: 'citation', index: Number(matched[1]) })
        index += matched[0].length
        continue
      }
    }

    if (char === '【') {
      const matched = /^【(\d+)】/.exec(text.slice(index))
      if (matched) {
        flush()
        pieces.push({ kind: 'citation', index: Number(matched[1]) })
        index += matched[0].length
        continue
      }
    }

    buffer += char
    index += 1
  }

  flush()
  return pieces
}

const toStyle = (align?: 'left' | 'center' | 'right' | null): JSX.CSSProperties | undefined =>
  align ? { 'text-align': align } : undefined

/**
 * Markdown 渲染：marked 只做词法分析，节点交给 Solid 渲染，
 * Markdown rendering: marked only tokenizes, and Solid renders the nodes,
 * 因此每种节点都能通过 components 换成自定义组件（图片预览、代码高亮等）。
 * so every node type can be swapped for a custom component via components (image preview, code highlighting, etc.).
 */
export function Markdown(props: MarkdownProps) {
  const [local, rest] = splitProps(props, ['content', 'components', 'allowHtml', 'breaks', 'class'])
  const prepared = createMemo(() => {
    const block = extractBlockMath(local.content, !!local.components?.mathBlock)
    const inline = extractInlineMath(block.source, !!local.components?.mathInline)
    return { source: inline.source, blocks: block.blocks, inline: inline.values }
  })
  const tokens = createMemo(() =>
    lexer(prepared().source, { gfm: true, breaks: local.breaks ?? false }),
  )

  const renderInline = (list: Token[] | undefined): JSX.Element => (
    <For each={list ?? []}>{token => renderInlineToken(token)}</For>
  )

  const renderText = (text: string): JSX.Element => {
    const custom = local.components
    const pieces: InlinePiece[] = []

    const pushText = (chunk: string) => {
      if (!chunk) return
      if (custom?.citation) pieces.push(...splitCitations(chunk))
      else pieces.push(chunk)
    }

    if (custom?.mathInline) {
      const pattern = new RegExp(INLINE_MATH_PATTERN.source, 'g')
      let cursor = 0
      let matched: RegExpExecArray | null
      const values = prepared().inline

      while ((matched = pattern.exec(text))) {
        pushText(text.slice(cursor, matched.index))
        pieces.push({ kind: 'math', value: values[Number(matched[1])] ?? '' })
        cursor = matched.index + matched[0].length
      }
      pushText(text.slice(cursor))
    } else {
      pushText(text)
    }

    if (pieces.length === 1 && isString(pieces[0])) return pieces[0]

    return (
      <For each={pieces}>
        {piece =>
          isString(piece)
            ? piece
            : piece.kind === 'math'
              ? custom!.mathInline!({ value: piece.value })
              : custom!.citation!({ index: piece.index })
        }
      </For>
    )
  }

  const renderInlineToken = (token: Token): JSX.Element => {
    const custom = local.components
    switch (token.type) {
      case 'text':
        return token.tokens ? renderInline(token.tokens) : renderText(token.text)
      case 'escape':
        return token.text
      case 'br':
        return <br />
      case 'strong': {
        const children = renderInline(token.tokens)
        return custom?.strong ? custom.strong({ children }) : <strong>{children}</strong>
      }
      case 'em': {
        const children = renderInline(token.tokens)
        return custom?.em ? custom.em({ children }) : <em>{children}</em>
      }
      case 'del': {
        const children = renderInline(token.tokens)
        return custom?.del ? custom.del({ children }) : <del>{children}</del>
      }
      case 'codespan': {
        const code = (token as Tokens.Codespan).text
        return custom?.inlineCode ? custom.inlineCode({ code }) : <code class="ew-markdown__code">{code}</code>
      }
      case 'link': {
        const link = token as Tokens.Link
        const children = renderInline(link.tokens)
        if (custom?.link) return custom.link({ href: link.href, title: link.title ?? undefined, children })
        const external = /^https?:\/\//.test(link.href)
        return (
          <a
            href={link.href}
            title={link.title ?? undefined}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
          >
            {children}
          </a>
        )
      }
      case 'image': {
        const image = token as Tokens.Image
        if (custom?.image)
          return custom.image({ src: image.href, alt: image.text || undefined, title: image.title ?? undefined })
        return (
          <img
            class="ew-markdown__img"
            src={image.href}
            alt={image.text}
            title={image.title ?? undefined}
            loading="lazy"
          />
        )
      }
      case 'html':
        return local.allowHtml ? <span innerHTML={(token as Tokens.HTML).text} /> : (token as Tokens.HTML).text
      default:
        return 'raw' in token && isString(token.raw) ? token.raw : ''
    }
  }

  const renderItems = (list: Token[] | undefined): JSX.Element => (
    <For each={list ?? []}>{token => renderBlockToken(token)}</For>
  )

  const renderBlockToken = (token: Token): JSX.Element => {
    const custom = local.components
    switch (token.type) {
      case 'space':
        return null
      case 'heading': {
        const heading = token as Tokens.Heading
        const children = renderInline(heading.tokens)
        if (custom?.heading) return custom.heading({ depth: heading.depth, children })
        const tag = `h${heading.depth}`
        return <Dynamic component={tag}>{children}</Dynamic>
      }
      case 'paragraph': {
        const paragraph = token as Tokens.Paragraph
        const matched = BLOCK_MATH_PATTERN.exec(paragraph.text.trim())
        const block = matched ? prepared().blocks[Number(matched[1])] : undefined
        if (block !== undefined && custom?.mathBlock) return custom.mathBlock({ value: block })
        const children = renderInline(paragraph.tokens)
        return custom?.paragraph ? custom.paragraph({ children }) : <p>{children}</p>
      }
      case 'blockquote': {
        const children = renderItems((token as Tokens.Blockquote).tokens)
        return custom?.blockquote ? custom.blockquote({ children }) : <blockquote>{children}</blockquote>
      }
      case 'hr':
        return custom?.hr ? custom.hr() : <hr />
      case 'code': {
        const code = token as Tokens.Code
        const lang = code.lang || undefined
        if (custom?.code) return custom.code({ code: code.text, lang })
        return (
          <pre class="ew-markdown__pre">
            <code class={lang ? `language-${lang}` : undefined}>{code.text}</code>
          </pre>
        )
      }
      case 'list': {
        const list = token as Tokens.List
        const start = isNumber(list.start) ? list.start : 1
        const children = (
          <For each={list.items}>
            {item => {
              const content = renderItems(item.tokens)
              return local.components?.listItem
                ? local.components.listItem({ children: content, task: item.task, checked: item.checked ?? false })
                : <li>{content}</li>
            }}
          </For>
        )
        if (local.components?.list)
          return local.components.list({ ordered: list.ordered, start, children })
        return list.ordered ? <ol start={start}>{children}</ol> : <ul>{children}</ul>
      }
      case 'table': {
        const table = token as Tokens.Table
        const header = (
          <tr>
            <For each={table.header}>
              {(cell, index) => (
                <th style={toStyle(table.align[index()])}>{renderInline(cell.tokens)}</th>
              )}
            </For>
          </tr>
        )
        const body = (
          <For each={table.rows}>
            {row => (
              <tr>
                <For each={row}>
                  {(cell, index) => (
                    <td style={toStyle(table.align[index()])}>{renderInline(cell.tokens)}</td>
                  )}
                </For>
              </tr>
            )}
          </For>
        )
        if (local.components?.table) return local.components.table({ header, body })
        return (
          <div class="ew-markdown__table-wrap">
            <table class="ew-markdown__table">
              <thead>{header}</thead>
              <tbody>{body}</tbody>
            </table>
          </div>
        )
      }
      case 'html': {
        const html = (token as Tokens.HTML).text
        return local.allowHtml ? <div innerHTML={html} /> : <p>{html}</p>
      }
      default:
        return renderInline((token as Token & { tokens?: Token[] }).tokens)
    }
  }

  return (
    <div class={cn('ew-markdown', local.class)} {...rest}>
      {renderItems(tokens())}
    </div>
  )
}
