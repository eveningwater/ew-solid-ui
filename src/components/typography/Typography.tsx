import { Show, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { toast } from '../toast'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { copyText } from '../../utils/clipboard'

export type TypographyType = 'default' | 'secondary' | 'success' | 'warning' | 'danger'

export interface EllipsisConfig {
  /** 最多显示几行，默认 1 */
  rows?: number
}

interface TypographyBaseProps {
  type?: TypographyType
  /** 单行或多行省略 */
  ellipsis?: boolean | EllipsisConfig
  class?: string
  children?: JSX.Element
}

export interface TextProps extends TypographyBaseProps {
  strong?: boolean
  italic?: boolean
  underline?: boolean
  delete?: boolean
  /** 行内代码样式 */
  code?: boolean
  /** 高亮样式 */
  mark?: boolean
  /** 追加复制按钮，仅对纯文本内容生效 */
  copyable?: boolean
}

export interface TitleProps extends TypographyBaseProps {
  /** 标题级别，默认 1 */
  level?: 1 | 2 | 3 | 4 | 5
}

export interface ParagraphProps extends TextProps {}

export interface LinkProps extends TypographyBaseProps {
  href?: string
  target?: string
  rel?: string
  disabled?: boolean
  underline?: boolean
  onClick?: (event: MouseEvent) => void
}

const typeClass = (type?: TypographyType) =>
  type && type !== 'default' ? `ew-typography--${type}` : undefined

const ellipsisClass = (ellipsis?: boolean | EllipsisConfig) => {
  if (!ellipsis) return undefined
  return typeof ellipsis === 'object' && (ellipsis.rows ?? 1) > 1
    ? 'ew-typography--ellipsis-multi'
    : 'ew-typography--ellipsis'
}

const ellipsisStyle = (ellipsis?: boolean | EllipsisConfig): JSX.CSSProperties | undefined => {
  if (typeof ellipsis !== 'object' || !ellipsis?.rows || ellipsis.rows <= 1) return undefined
  return { '--ew-typography-rows': String(ellipsis.rows) } as JSX.CSSProperties
}

/** 复制按钮：文本内容复制到剪贴板并给出轻提示 */
function CopyButton(props: { text: string }) {
  const t = useLocale()
  const [copied, setCopied] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  onCleanup(() => {
    if (timer) clearTimeout(timer)
  })

  const onCopy = async () => {
    const ok = await copyText(props.text)
    if (!ok) return
    setCopied(true)
    toast.success(t.typography.copied)
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => setCopied(false), 1600)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      class="ew-typography__copy"
      aria-label={copied() ? t.typography.copied : t.typography.copy}
      onClick={onCopy}
    >
      <Icon name={copied() ? 'check' : 'copy'} size="xs" />
    </Button>
  )
}

/** 正文文本：类型色、加粗/斜体/下划线/删除线、行内代码与高亮、省略、复制 */
export function Text(props: TextProps) {
  const [local, rest] = splitProps(props, [
    'type',
    'strong',
    'italic',
    'underline',
    'delete',
    'code',
    'mark',
    'copyable',
    'ellipsis',
    'class',
    'children',
  ])

  const text = () =>
    typeof local.children === 'string' || typeof local.children === 'number'
      ? String(local.children)
      : ''

  const content = () => {
    if (local.code) return <code class="ew-typography__code">{local.children}</code>
    if (local.mark) return <mark class="ew-typography__mark">{local.children}</mark>
    return local.children
  }

  return (
    <span
      {...rest}
      class={cn(
        'ew-typography',
        'ew-typography--text',
        typeClass(local.type),
        local.strong && 'ew-typography--strong',
        local.italic && 'ew-typography--italic',
        local.underline && 'ew-typography--underline',
        local.delete && 'ew-typography--delete',
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      style={ellipsisStyle(local.ellipsis)}
    >
      {content()}
      <Show when={local.copyable && text()}>
        <CopyButton text={text()} />
      </Show>
    </span>
  )
}

/** 标题：h1 - h5，字号走 --ew-font-size-* 令牌 */
export function Title(props: TitleProps) {
  const [local, rest] = splitProps(props, ['level', 'type', 'ellipsis', 'class', 'children'])
  const tag = () => `h${local.level ?? 1}` as 'h1'

  return (
    <Dynamic
      {...rest}
      component={tag()}
      class={cn(
        'ew-typography',
        `ew-typography--title-${local.level ?? 1}`,
        typeClass(local.type),
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      style={ellipsisStyle(local.ellipsis)}
    >
      {local.children}
    </Dynamic>
  )
}

/** 段落：默认 1.8 行高，其余能力与 Text 一致 */
export function Paragraph(props: ParagraphProps) {
  const [local, rest] = splitProps(props, [
    'type',
    'strong',
    'italic',
    'underline',
    'delete',
    'code',
    'mark',
    'copyable',
    'ellipsis',
    'class',
    'children',
  ])

  const text = () =>
    typeof local.children === 'string' || typeof local.children === 'number'
      ? String(local.children)
      : ''

  return (
    <p
      {...rest}
      class={cn(
        'ew-typography',
        'ew-typography--paragraph',
        typeClass(local.type),
        local.strong && 'ew-typography--strong',
        local.italic && 'ew-typography--italic',
        local.underline && 'ew-typography--underline',
        local.delete && 'ew-typography--delete',
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      style={ellipsisStyle(local.ellipsis)}
    >
      {local.children}
      <Show when={local.copyable && text()}>
        <CopyButton text={text()} />
      </Show>
    </p>
  )
}

/** 链接：基于 Button 的 link 变体，支持 href / disabled / 下划线开关 */
export function Link(props: LinkProps) {
  const [local, rest] = splitProps(props, [
    'href',
    'target',
    'rel',
    'disabled',
    'underline',
    'type',
    'ellipsis',
    'class',
    'children',
    'onClick',
  ])

  return (
    <Button
      {...rest}
      variant="link"
      href={local.href}
      target={local.target}
      rel={local.rel}
      disabled={local.disabled}
      onClick={local.onClick}
      class={cn(
        'ew-typography',
        'ew-typography--link',
        typeClass(local.type),
        local.underline === false && 'ew-typography--no-underline',
        local.class,
      )}
    >
      {local.children}
    </Button>
  )
}

/** 命名空间形式：Typography.Text / Title / Paragraph / Link */
export const Typography = { Text, Title, Paragraph, Link }
