import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { isBrowser, isNumber, off, on } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface LayoutProps {
  /** 是否包含侧栏（横向排布） / Whether a sider is present (horizontal arrangement) */
  hasSider?: boolean
  /** 语义角色等原生属性透传到根节点 / Native attributes such as role forwarded to the root */
  role?: LayoutRole
  /** 根节点引用，用于测量或浮层定位 / Root element ref, for measuring or anchoring overlays */
  ref?: (el: HTMLDivElement) => void
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
}

export interface LayoutHeaderProps {
  /** 头部高度，默认取 --ew-layout-header-height / Header height; defaults to --ew-layout-header-height */
  height?: string
  /** 裸头部：去掉固定高度、内边距、分隔线与背景 / Bare header: drops the fixed height, padding, divider and background */
  bare?: boolean
  /** 语义角色等原生属性透传到根节点 / Native attributes such as role forwarded to the root */
  role?: LayoutRole
  /** 根节点引用，用于测量或浮层定位 / Root element ref, for measuring or anchoring overlays */
  ref?: (el: HTMLElement) => void
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
}

export interface LayoutSiderProps {
  width?: number | string
  collapsedWidth?: number
  /** 受控折叠；不传时内部维护 / Controlled collapsed state; managed internally when omitted */
  collapsed?: boolean
  collapsible?: boolean
  onCollapse?: (collapsed: boolean) => void
  theme?: 'light' | 'dark'
  /** 低于该断点时自动折叠 / Auto-collapse below this breakpoint */
  breakpoint?: 'sm' | 'md' | 'lg'
  /** 裸侧栏：去掉固定宽度、右边框、背景与 overflow，并省掉内层 body 包裹 / Bare sider: drops the fixed width, right border, background and overflow, and omits the inner body wrapper */
  bare?: boolean
  /** 语义角色等原生属性透传到根节点 / Native attributes such as role forwarded to the root */
  role?: LayoutRole
  /** 根节点引用，用于测量或浮层定位 / Root element ref, for measuring or anchoring overlays */
  ref?: (el: HTMLElement) => void
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
}

export interface LayoutContentProps {
  /** 语义角色等原生属性透传到根节点 / Native attributes such as role forwarded to the root */
  role?: LayoutRole
  /** 裸内容区：去掉默认内边距 / Bare content: drops the default padding */
  bare?: boolean
  /** 根节点引用，用于测量或浮层定位 / Root element ref, for measuring or anchoring overlays */
  ref?: (el: HTMLElement) => void
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
}

export interface LayoutFooterProps {
  /** 语义角色等原生属性透传到根节点 / Native attributes such as role forwarded to the root */
  role?: LayoutRole
  /** 裸页脚：去掉默认内边距 / Bare footer: drops the default padding */
  bare?: boolean
  /** 根节点引用，用于测量或浮层定位 / Root element ref, for measuring or anchoring overlays */
  ref?: (el: HTMLElement) => void
  class?: string
  style?: JSX.CSSProperties
  children?: JSX.Element
}

const BREAKPOINTS = { sm: 639, md: 767, lg: 1023 }

/** 原生 role 属性类型 / Native role attribute type */
type LayoutRole = JSX.HTMLAttributes<HTMLElement>['role']

const toWidth = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/** 布局容器：纵向排列，hasSider 时与侧栏横向排列 / Layout container: stacks vertically, or places the sider beside the content when hasSider is set */
export function Layout(props: LayoutProps) {
  const [local, rest] = splitProps(props, ['hasSider', 'class', 'style', 'children'])
  return (
    <div
      {...rest}
      class={cn('ew-layout', local.hasSider && 'ew-layout--has-sider', local.class)}
      style={local.style}
    >
      {local.children}
    </div>
  )
}

export function LayoutHeader(props: LayoutHeaderProps) {
  const [local, rest] = splitProps(props, ['height', 'bare', 'class', 'style', 'children'])
  return (
    <header
      {...rest}
      class={cn('ew-layout__header', local.bare && 'ew-layout__header--bare', local.class)}
      style={{ height: local.bare && local.height === undefined ? undefined : local.height, ...local.style }}
    >
      {local.children}
    </header>
  )
}

/** 侧栏：受控/非受控折叠、可折叠按钮，以及 breakpoint 自动折叠 / Sider: controlled or uncontrolled collapse, a collapse trigger and breakpoint-based auto-collapse */
export function LayoutSider(props: LayoutSiderProps) {
  const t = useLocale()
  const [local, rest] = splitProps(props, [
    'width',
    'collapsedWidth',
    'collapsed',
    'collapsible',
    'onCollapse',
    'theme',
    'breakpoint',
    'bare',
    'class',
    'style',
    'children',
  ])

  const [inner, setInner] = createSignal(local.collapsed ?? false)

  const isCollapsed = () => local.collapsed ?? inner()

  createEffect(() => {
    if (local.collapsed !== undefined) setInner(local.collapsed)
  })

  onMount(() => {
    const breakpoint = local.breakpoint
    if (!breakpoint || !isBrowser) return
    const query = window.matchMedia(`(max-width: ${BREAKPOINTS[breakpoint]}px)`)
    const sync = () => {
      if (!query.matches) return
      setInner(true)
      local.onCollapse?.(true)
    }
    sync()
    on(query, 'change', sync)
    onCleanup(() => off(query, 'change', sync))
  })

  const toggle = () => {
    const next = !isCollapsed()
    setInner(next)
    local.onCollapse?.(next)
  }

  return (
    <aside
      {...rest}
      class={cn(
        'ew-layout__sider',
        isCollapsed() && 'ew-layout__sider--collapsed',
        local.theme === 'dark' && 'ew-layout__sider--dark',
        local.bare && 'ew-layout__sider--bare',
        local.class,
      )}
      style={{
        width:
          local.bare && local.width === undefined
            ? undefined
            : isCollapsed()
              ? `${local.collapsedWidth ?? 64}px`
              : toWidth(local.width ?? 'var(--ew-layout-sider-width)'),
        ...local.style,
      }}
    >
      <Show when={!local.bare} fallback={local.children}>
        <div class="ew-layout__sider-body">{local.children}</div>
      </Show>
      <Show when={local.collapsible}>
        <div class="ew-layout__sider-trigger">
          <Button
            variant="ghost"
            size="sm"
            block
            aria-label={isCollapsed() ? t.layout.expand : t.layout.collapse}
            onClick={toggle}
          >
            <Icon name={isCollapsed() ? 'chevron-right' : 'chevron-left'} size="sm" />
          </Button>
        </div>
      </Show>
    </aside>
  )
}

export function LayoutContent(props: LayoutContentProps) {
  const [local, rest] = splitProps(props, ['bare', 'class', 'style', 'children'])
  return (
    <main
      {...rest}
      class={cn('ew-layout__content', local.bare && 'ew-layout__content--bare', local.class)}
      style={local.style}
    >
      {local.children}
    </main>
  )
}

export function LayoutFooter(props: LayoutFooterProps) {
  const [local, rest] = splitProps(props, ['bare', 'class', 'style', 'children'])
  return (
    <footer
      {...rest}
      class={cn('ew-layout__footer', local.bare && 'ew-layout__footer--bare', local.class)}
      style={local.style}
    >
      {local.children}
    </footer>
  )
}
