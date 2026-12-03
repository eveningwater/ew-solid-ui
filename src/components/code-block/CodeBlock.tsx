import { Show, createEffect, createMemo, createSignal, splitProps } from 'solid-js'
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
import { useCopy } from '../../headless/useCopy'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 常用语言只注册一次，避免每个实例重复注册 / Common languages are registered once so instances do not register them again */
let registered = false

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

const registerLanguages = () => {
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

/** 语言别名 → 注册名 / Language alias → registered name */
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
  /** 语言标识：ts / tsx / js / jsx / css / html / json / bash / md / plaintext / Language identifier: ts / tsx / js / jsx / css / html / json / bash / md / plaintext */
  language?: string
  /** 头部标题，默认展示语言名 / Header title, defaults to the language name */
  title?: string
  /** 是否展示复制按钮，默认 true / Whether to show the copy button, defaults to true */
  copyable?: boolean
  /** 长行是否换行，默认不换行（横向滚动） / Whether long lines wrap; off by default (horizontal scrolling) */
  wrap?: boolean
  /** 代码过长时是否展示折叠开关，默认 false / Whether to show the fold toggle for long code, defaults to false */
  collapsible?: boolean
  /** 折叠状态下是否默认展开，默认 false / Whether it starts expanded while collapsed, defaults to false */
  defaultExpanded?: boolean
  /** 受控展开状态，配合 onOpenChange 使用 / Controlled expanded state, use with onOpenChange */
  open?: boolean
  /** 展开状态变化回调 / Called whenever the expanded state changes */
  onOpenChange?: (open: boolean) => void
  /** 折叠状态下的可视高度（px），默认 200 / Visible height in px while collapsed, defaults to 200 */
  maxHeight?: number
  class?: string
}

/**
 * 代码高亮块：highlight.js 负责分词着色，组件只处理主题、复制与横向滚动。
 * Code highlight block: highlight.js handles tokenizing and coloring, while this
 * component only covers theming, copying and horizontal scrolling.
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
    'open',
    'onOpenChange',
    'maxHeight',
    'class',
  ])
  const [expanded, setExpanded] = createSignal(local.open ?? local.defaultExpanded === true)
  // 展开时量出内容真实高度，折叠动画才能从 maxHeight 平滑过渡到完整高度
  // Measure the real content height on expand so the fold animates from maxHeight to full height
  const [fullHeight, setFullHeight] = createSignal(0)
  let bodyEl: HTMLPreElement | undefined
  const { copied, copy: copyCode } = useCopy()

  createEffect(() => {
    if (local.open !== undefined) setExpanded(local.open)
  })

  createEffect(() => {
    // 依赖代码内容，内容变化时重新量高 / Re-measure when the code changes
    local.code
    if (expanded() && bodyEl) setFullHeight(bodyEl.offsetHeight)
  })

  const toggle = () => {
    const next = !expanded()
    // 先量高再切状态，max-height 才能从收起高度平滑过渡到完整高度
    // Measure before flipping so max-height can transition smoothly to the full height
    if (next && bodyEl) setFullHeight(bodyEl.offsetHeight)
    setExpanded(next)
    local.onOpenChange?.(next)
  }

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

  const copy = () => {
    void copyCode(local.code)
  }

  const body = (
    <pre
      ref={el => {
        bodyEl = el
      }}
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
            style={{
              // 未量到高度时先停在收起高度，量到后再过渡到完整高度
              // Stay at the collapsed height until the full height is measured
              'max-height': `${expanded() && fullHeight() > 0 ? fullHeight() : (local.maxHeight ?? 200)}px`,
            }}
          >
            {body}
          </div>
          <span class="ew-code-block__fade" classList={{ 'is-hidden': expanded() }} />
        </div>
        <div class="ew-code-block__fold">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded()}
            onClick={toggle}
          >
            <Icon name={expanded() ? 'chevron-up' : 'chevron-down'} size="sm" />
            {expanded() ? t.codeBlock.collapse : t.codeBlock.expand}
          </Button>
        </div>
      </Show>
    </div>
  )
}
