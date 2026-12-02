import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isFunction } from '@ew-color-picker/utils'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { resolveTagColor, type TagColor } from './colors'
import { CheckableTag } from './CheckableTag'
import { CheckableTagGroup } from './CheckableTagGroup'

export type TagTone = 'default' | 'primary' | 'success' | 'warning' | 'danger'
export type TagVariant = 'filled' | 'solid' | 'outlined'
export type TagSemanticSlot = 'root' | 'icon' | 'content' | 'close'
type SlotRecord<T> = Partial<Record<TagSemanticSlot, T>>

export interface TagClosableOptions {
  closeIcon?: JSX.Element
  'aria-label'?: string
}

export interface TagProps {
  /** 语义色（本库扩展），设置 color 时不生效 / Semantic tone (library extension); ignored when color is set */
  tone?: TagTone
  size?: 'sm' | 'md'
  /** 预设色、状态色或自定义 CSS 颜色，对齐 antd color / Preset color, status color or custom CSS color, matching antd color */
  color?: TagColor
  /** 标签变体，默认 filled / Tag variant, defaults to filled */
  variant?: TagVariant
  icon?: JSX.Element
  /** 存在 href 时根节点渲染为 <a> / When href is present the root renders as an <a> element */
  href?: string
  target?: string
  disabled?: boolean
  /** 可关闭；对象形式可配置关闭图标与 aria 文案 / Closable; the object form configures the close icon and aria label */
  closable?: boolean | TagClosableOptions
  /** 自定义关闭图标；true 显示默认图标，false 或 null 隐藏 / Custom close icon; true shows the default icon, false or null hides it */
  closeIcon?: JSX.Element | boolean | null
  /** 关闭回调，可调用 event.preventDefault() 阻止关闭 / Close callback; call event.preventDefault() to keep the tag open */
  onClose?: (event: MouseEvent) => void
  /** 可选中（本库扩展），等同于内置的 CheckableTag 语义 / Checkable (library extension), equivalent to the built-in CheckableTag semantics */
  checkable?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
  onClick?: (event: MouseEvent) => void
  class?: string
  style?: JSX.CSSProperties
  classNames?: SlotRecord<string> | ((info: { props: TagProps }) => SlotRecord<string>)
  styles?: SlotRecord<JSX.CSSProperties> | ((info: { props: TagProps }) => SlotRecord<JSX.CSSProperties>)
  children?: JSX.Element
}

/** 标签：语义色、预设色与状态色、三种变体、图标、链接、可关闭与可选中 / Tag: semantic tones, preset and status colors, three variants, icon, link, closable and checkable */
function TagBase(props: TagProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'tone',
    'size',
    'color',
    'variant',
    'icon',
    'href',
    'target',
    'disabled',
    'closable',
    'closeIcon',
    'onClose',
    'checkable',
    'checked',
    'onChange',
    'onClick',
    'class',
    'style',
    'classNames',
    'styles',
    'children',
  ])
  const [visible, setVisible] = createSignal(true)

  const pickSlot = <T,>(source: SlotRecord<T> | ((info: { props: TagProps }) => SlotRecord<T>) | undefined, slot: TagSemanticSlot) =>
    isFunction(source) ? source({ props })[slot] : source?.[slot]
  const slotClass = (slot: TagSemanticSlot) => pickSlot(local.classNames, slot)
  const slotStyle = (slot: TagSemanticSlot) => pickSlot(local.styles, slot)

  const closableOptions = (): TagClosableOptions =>
    typeof local.closable === 'object' && local.closable !== null ? local.closable : {}

  const showClose = () => {
    if (local.closeIcon === false || local.closeIcon === null) return false
    if (local.closeIcon !== undefined) return true
    if (local.closable === true) return true
    return typeof local.closable === 'object' && local.closable !== null
  }

  const closeIcon = () => {
    const options = closableOptions()
    if (local.closeIcon !== undefined && typeof local.closeIcon !== 'boolean') {
      return local.closeIcon
    }
    return options.closeIcon ?? <Icon name="close" size="xs" />
  }

  const closeLabel = () => closableOptions()['aria-label'] ?? t.tag.close

  const rootClass = () =>
    cn(
      'ew-tag',
      `ew-tag--${local.variant ?? 'filled'}`,
      local.color !== undefined && 'ew-tag--colored',
      local.size === 'sm' && 'ew-tag--sm',
      local.tone && local.color === undefined && local.tone !== 'default' && `ew-tag--${local.tone}`,
      local.checkable && 'ew-tag--checkable',
      local.checkable && local.checked && 'ew-tag--checked',
      local.disabled && 'ew-tag--disabled',
      local.href !== undefined && 'ew-tag--link',
      slotClass('root'),
      local.class,
    )

  const rootStyle = () => {
    const color = resolveTagColor(local.color)
    return {
      ...(color ? { '--ew-tag-color': color } : {}),
      ...(local.style ?? {}),
      ...(slotStyle('root') ?? {}),
    } as JSX.CSSProperties
  }

  const triggerClose = (event: MouseEvent) => {
    if (local.disabled) return
    event.stopPropagation()
    local.onClose?.(event)
    if (event.defaultPrevented) return
    if (local.href !== undefined) event.preventDefault()
    setVisible(false)
  }

  const handleClick = (event: MouseEvent) => {
    if (local.disabled) {
      event.preventDefault()
      return
    }
    if (local.checkable) local.onChange?.(!local.checked)
    local.onClick?.(event)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!local.checkable || local.disabled) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!event.repeat) local.onChange?.(!local.checked)
  }

  const renderInner = () => (
    <>
      <Show when={local.icon}>
        <span
          class={cn('ew-tag__icon', slotClass('icon'))}
          style={slotStyle('icon')}
          aria-hidden="true"
        >
          {local.icon}
        </span>
      </Show>
      <span class={cn('ew-tag__content', slotClass('content'))} style={slotStyle('content')}>
        {local.children}
      </span>
      <Show when={showClose()}>
        <span
          class={cn('ew-tag__close', slotClass('close'))}
          style={slotStyle('close')}
          role="button"
          tabindex={local.disabled ? -1 : 0}
          aria-label={closeLabel()}
          aria-disabled={local.disabled ? 'true' : undefined}
          onClick={triggerClose}
          onKeyDown={event => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            if (!event.repeat) (event.currentTarget as HTMLElement).click()
          }}
        >
          {closeIcon()}
        </span>
      </Show>
    </>
  )

  return (
    <Show when={visible()}>
      <Dynamic
        component={local.href !== undefined ? 'a' : 'span'}
        class={rootClass()}
        style={rootStyle()}
        href={local.disabled ? undefined : local.href}
        target={local.target}
        role={local.checkable ? 'checkbox' : undefined}
        aria-checked={local.checkable ? !!local.checked : undefined}
        aria-disabled={local.disabled ? 'true' : undefined}
        tabindex={local.checkable ? (local.disabled ? -1 : 0) : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {renderInner()}
      </Dynamic>
    </Show>
  )
}

/** Tag 同时挂载 CheckableTag 与 CheckableTagGroup 子组件，对齐 antd 用法 / Tag also carries the CheckableTag and CheckableTagGroup sub-components, matching antd usage */
export const Tag = Object.assign(TagBase, { CheckableTag, CheckableTagGroup })
export type TagComponent = typeof Tag