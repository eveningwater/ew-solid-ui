import { Show, createMemo, createSignal, onCleanup, splitProps } from 'solid-js'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import javascript from 'highlight.js/lib/languages/javascript'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import markdown from 'highlight.js/lib/languages/markdown'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { copyText } from '../../utils/clipboard'

/** 常用语言只注册一次，避免每个实例重复注册 */
let registered = false
const registerLanguages = () => {
  if (registered) return
  registered = true
  hljs.registerLanguage('typescript', typescript)
  hljs.registerLanguage('javascript', javascript)
  hljs.registerLanguage('css', css)
  hljs.registerLanguage('xml', xml)
  hljs.registerLanguage('json', json)
  hljs.registerLanguage('bash', bash)
  hljs.registerLanguage('markdown', markdown)
}

/** 语言别名 → 注册名 */
const ALIAS: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  html: 'xml',
  vue: 'xml',
  svg: 'xml',
  md: 'markdown',
  sh: 'bash',
  shell: 'bash',
}

const escapeHtml = (text: string) =>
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

export interface CodeBlockProps {
  code: string
  /** 语言标识：ts / tsx / js / jsx / css / html / json / bash / md / plaintext */
  language?: string
  /** 头部标题，默认展示语言名 */
  title?: string
  /** 是否展示复制按钮，默认 true */
  copyable?: boolean
  /** 长行是否换行，默认不换行（横向滚动） */
  wrap?: boolean
  /** 代码过长时是否展示折叠开关，默认 false */
  collapsible?: boolean
  /** 折叠状态下是否默认展开，默认 false */
  defaultExpanded?: boolean
  /** 折叠状态下的可视高度（px），默认 200 */
  maxHeight?: number
  class?: string
}

/**
 * 代码高亮块：highlight.js 负责分词着色，组件只处理主题、复制与横向滚动。
 */
export function CodeBlock(props: CodeBlockProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'code',
    'language',
    'title',
    'copyable',
    'wrap',
    'collapsible',
    'defaultExpanded',
    'maxHeight',
    'class',
  ])
  const [copied, setCopied] = createSignal(false)
  const [expanded, setExpanded] = createSignal(local.defaultExpanded === true)
  let timer: number | undefined

  const language = createMemo(() => {
    const raw = (local.language ?? 'plaintext').toLowerCase()
    return ALIAS[raw] ?? raw
  })

  const displayTitle = createMemo(() => {
    if (local.title) return local.title
    const name = local.language ?? 'plaintext'
    return name.toUpperCase()
  })

  const highlighted = createMemo(() => {
    registerLanguages()
    const code = local.code ?? ''
    const lang = language()
    if (!hljs.getLanguage(lang)) return escapeHtml(code)
    return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
  })

  const copy = async () => {
    const ok = await copyText(local.code)
    if (!ok) return
    setCopied(true)
    window.clearTimeout(timer)
    timer = window.setTimeout(() => setCopied(false), 1600)
  }

  onCleanup(() => window.clearTimeout(timer))

  const body = (
    <pre
      class={cn('ew-code-block__body', local.wrap && 'ew-code-block__body--wrap')}
      tabindex="0"
    >
      <code class="hljs ew-code-block__code" innerHTML={highlighted()} />
    </pre>
  )

  return (
    <div class={cn('ew-code-block', local.class)}>
      <div class="ew-code-block__head">
        <span class="ew-code-block__title">{displayTitle()}</span>
        <Show when={local.copyable !== false}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-code-block__copy"
            aria-label={copied() ? t.codeBlock.copied : t.codeBlock.copy}
            onClick={copy}
          >
            <Icon name={copied() ? 'check' : 'copy'} size="sm" />
            {copied() ? t.codeBlock.copied : t.codeBlock.copy}
          </Button>
        </Show>
      </div>

      <Show
        when={local.collapsible}
        fallback={body}
      >
        <div class="ew-code-block__fold-area">
          <div
            class="ew-code-block__scroll"
            classList={{ 'is-collapsed': !expanded() }}
            style={{ 'max-height': expanded() ? undefined : `${local.maxHeight ?? 200}px` }}
          >
            {body}
          </div>
          <Show when={!expanded()}>
            <span class="ew-code-block__fade" />
          </Show>
        </div>
        <div class="ew-code-block__fold">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded()}
            onClick={() => setExpanded(value => !value)}
          >
            <Icon name={expanded() ? 'chevron-up' : 'chevron-down'} size="sm" />
            {expanded() ? t.codeBlock.collapse : t.codeBlock.expand}
          </Button>
        </div>
      </Show>
    </div>
  )
}
