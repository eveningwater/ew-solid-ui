import { For, createMemo, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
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
}

export interface MarkdownProps {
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

const toStyle = (align?: 'left' | 'center' | 'right' | null): JSX.CSSProperties | undefined =>
  align ? { 'text-align': align } : undefined

/**
 * Markdown 渲染：marked 只做词法分析，节点交给 Solid 渲染，
 * Markdown rendering: marked only tokenizes, and Solid renders the nodes,
 * 因此每种节点都能通过 components 换成自定义组件（图片预览、代码高亮等）。
 * so every node type can be swapped for a custom component via components (image preview, code highlighting, etc.).
 */
export function Markdown(props: MarkdownProps) {
  const [local] = splitProps(props, ['content', 'components', 'allowHtml', 'breaks', 'class'])
  const tokens = createMemo(() => lexer(local.content, { gfm: true, breaks: local.breaks ?? false }))

  const renderInline = (list: Token[] | undefined): JSX.Element => (
    <For each={list ?? []}>{token => renderInlineToken(token)}</For>
  )

  const renderInlineToken = (token: Token): JSX.Element => {
    const custom = local.components
    switch (token.type) {
      case 'text':
        return token.tokens ? renderInline(token.tokens) : token.text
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
        return 'raw' in token && typeof token.raw === 'string' ? token.raw : ''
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
        const children = renderInline((token as Tokens.Paragraph).tokens)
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
        const start = typeof list.start === 'number' ? list.start : 1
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
    <div class={cn('ew-markdown', local.class)}>
      {renderItems(tokens())}
    </div>
  )
}
