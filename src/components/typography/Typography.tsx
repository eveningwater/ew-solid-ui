import { Show, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber, isShallowObject, isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { toast } from '../toast'
import { useCopy } from '../../headless/useCopy'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type TypographyType = 'default' | 'secondary' | 'success' | 'warning' | 'danger'

export interface EllipsisConfig {
  /** 最多显示几行，默认 1 / Maximum number of visible rows, defaults to 1 */
  rows?: number
}

interface TypographyBaseProps {
  /** 根元素 id，供命令式查询或锚点使用 / Root element id for imperative lookups or anchors */
  id?: string
  /** 任意 data-* 属性，落到根元素 / Arbitrary data-* attributes land on the root element */
  [key: `data-${string}`]: string | number | boolean | undefined
  type?: TypographyType
  /** 单行或多行省略 / Single-line or multi-line ellipsis */
  ellipsis?: boolean | EllipsisConfig
  class?: string
  children?: JSX.Element
}

export interface TextProps extends TypographyBaseProps {
  strong?: boolean
  italic?: boolean
  underline?: boolean
  delete?: boolean
  /** 行内代码样式 / Inline code style */
  code?: boolean
  /** 高亮样式 / Highlight style */
  mark?: boolean
  /** 追加复制按钮，仅对纯文本内容生效 / Append a copy button; only takes effect for plain text content */
  copyable?: boolean
}

export interface TitleProps extends TypographyBaseProps {
  /** 标题级别，默认 1 / Heading level, defaults to 1 */
  level?: 1 | 2 | 3 | 4 | 5
}

export interface ParagraphProps extends TextProps {}

export interface LinkProps extends TypographyBaseProps {
  href?: string
  target?: string
  rel?: string
  disabled?: boolean
  underline?: boolean
  /**
   * 裸链接：直出原生 <a>，不带 Button 的 display / padding / color，
   * 也不套 Typography 基础字号与颜色，font / color 跟随父级；传 type 可重新指定语义色
   * Bare link: renders a native <a> without the Button display / padding / color and without
   * the Typography base font-size and color, so font / color inherit from the parent; pass
   * type to opt back into a semantic color.
   */
  bare?: boolean
  onClick?: (event: MouseEvent) => void
}

const typeClass = (type?: TypographyType) =>
  type && type !== 'default' ? `ew-typography--${type}` : undefined

const ellipsisClass = (ellipsis?: boolean | EllipsisConfig) => {
  if (!ellipsis) return undefined
  return isShallowObject(ellipsis) && (ellipsis.rows ?? 1) > 1
    ? 'ew-typography--ellipsis-multi'
    : 'ew-typography--ellipsis'
}

const ellipsisStyle = (ellipsis?: boolean | EllipsisConfig): JSX.CSSProperties | undefined => {
  if (!isShallowObject(ellipsis) || !ellipsis.rows || ellipsis.rows <= 1) return undefined
  return { '--ew-typography-rows': String(ellipsis.rows) } as JSX.CSSProperties
}

/** 复制按钮：文本内容复制到剪贴板并给出轻提示 / Copy button: copies the text to the clipboard and shows a light toast */
function CopyButton(props: { text: string }) {
  const t = useLocale()
  const { copied, copy } = useCopy({ onCopied: () => toast.success(t.typography.copied) })

  const onCopy = () => {
    void copy(props.text)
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

/** 正文文本：类型色、加粗 / 斜体 / 下划线 / 删除线、行内代码与高亮、省略、复制 / Body text: type colors, bold / italic / underline / strikethrough, inline code and highlight, ellipsis and copy */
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
    isString(local.children) || isNumber(local.children)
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

/** 标题：h1 - h5，字号走 --ew-font-size-* 令牌 / Heading: h1 - h5, with font sizes taken from the --ew-font-size-* tokens */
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

/** 段落：默认 1.8 行高，其余能力与 Text 一致 / Paragraph: 1.8 line height by default, otherwise the same capabilities as Text */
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
    isString(local.children) || isNumber(local.children)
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

/** 链接：基于 Button 的 link 变体，bare 时直出原生 <a> / Link: built on the Button link variant, rendering a native <a> when bare */
export function Link(props: LinkProps) {
  const [local, rest] = splitProps(props, [
    'href',
    'target',
    'rel',
    'disabled',
    'underline',
    'bare',
    'type',
    'ellipsis',
    'class',
    'children',
    'onClick',
  ])

  return (
    <Button
      {...rest}
      variant={local.bare ? 'plain' : 'link'}
      href={local.href}
      target={local.target}
      rel={local.rel}
      disabled={local.disabled}
      onClick={local.onClick}
      class={cn(
        local.bare ? 'ew-typography--link-bare' : 'ew-typography ew-typography--link',
        typeClass(local.type),
        local.underline === false && 'ew-typography--no-underline',
        local.class,
      )}
    >
      {local.children}
    </Button>
  )
}

/** 命名空间形式：Typography.Text / Title / Paragraph / Link / Namespace form: Typography.Text / Title / Paragraph / Link */
export const Typography = { Text, Title, Paragraph, Link }
