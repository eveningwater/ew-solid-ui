import { Show, createSignal, onCleanup, type JSX } from 'solid-js'
import { copyText } from '@ew-color-picker/utils'
import type { ThemeConfig } from '../types'
import { useDocsOptional } from './context'
import { highlightInline } from './highlight'
import { createTranslator, type Translate } from './i18n'

/** 归一化后的代码块配置，themeConfig 的各类简写都在这里展开 */
export interface ResolvedCodeBlockOptions {
  copy: boolean
  labels: { copy: string; copied: string }
  resetDelay: number
  class?: string
  /** 组件页源码高亮开关，关闭时保持纯文本 */
  highlight: boolean
}

const DEFAULT_RESET_DELAY = 1600

/** 把 themeConfig.codeBlock 展开成运行时配置；false 表示整体关闭 */
export const resolveCodeBlockOptions = (
  config: ThemeConfig['codeBlock'],
  t: Translate,
): ResolvedCodeBlockOptions | null => {
  if (config === false) return null
  const options = config === true || config === undefined ? {} : config
  return {
    copy: options.copy ?? true,
    labels: {
      copy: options.labels?.copy ?? t('copy'),
      copied: options.labels?.copied ?? t('copied'),
    },
    resetDelay: options.resetDelay ?? DEFAULT_RESET_DELAY,
    class: options.class,
    highlight: options.highlight ?? false,
  }
}

export interface CodeCopyButtonProps {
  /** 点击时再取文本，避免 SSR 阶段访问 DOM；返回值会去掉结尾换行 */
  text: () => string
  labels: { copy: string; copied: string }
  /** 复制成功后恢复文案的毫秒数 */
  resetDelay?: number
}

/** 代码块与示例源码共用的复制按钮 */
export const CodeCopyButton = (props: CodeCopyButtonProps): JSX.Element => {
  const [copied, setCopied] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onClick = (): void => {
    void copyText(props.text().replace(/\n$/, '')).then(ok => {
      if (!ok) return
      setCopied(true)
      clearTimeout(timer)
      timer = setTimeout(() => setCopied(false), props.resetDelay ?? DEFAULT_RESET_DELAY)
    })
  }

  onCleanup(() => clearTimeout(timer))

  return (
    <button
      type="button"
      class="ew-code-copy"
      classList={{ 'ew-code-copy--copied': copied() }}
      aria-live="polite"
      onClick={onClick}
    >
      {copied() ? props.labels.copied : props.labels.copy}
    </button>
  )
}

/** 读取当前语言生效的代码块配置；没有 DocsProvider 时退化为英文默认值 */
export const useCodeBlockOptions = (): (() => ResolvedCodeBlockOptions | null) => {
  const docs = useDocsOptional()
  return () =>
    resolveCodeBlockOptions(docs?.themeConfig.codeBlock, docs ? docs.t : createTranslator('en'))
}

export interface HighlightedCodeProps {
  code: string
  /** 语言标识，默认 tsx，与组件示例保持一致 */
  lang?: string
}

/**
 * 组件页源码：默认输出纯文本，只有开启 `codeBlock.highlight`
 * 并注册过高亮器时才写入高亮 HTML，运行时保持零高亮依赖。
 */
export const HighlightedCode = (props: HighlightedCodeProps): JSX.Element => {
  const options = useCodeBlockOptions()
  return (
    <Show when={options()?.highlight} fallback={<code>{props.code}</code>}>
      <code innerHTML={highlightInline(props.code, props.lang)} />
    </Show>
  )
}

export interface CodeSourceProps {
  code: string
  /** 折叠标题 */
  label: string
  lang?: string
  /** 容器类名，默认与内置主题保持一致 */
  class?: string
}

/** 组件页源码折叠，展开时无需额外请求，高亮在渲染时同步完成 */
export const CodeSource = (props: CodeSourceProps): JSX.Element => (
  <details class={props.class ?? 'ew-doc-demo__source'}>
    <summary>{props.label}</summary>
    <pre>
      <HighlightedCode code={props.code} lang={props.lang} />
    </pre>
  </details>
)