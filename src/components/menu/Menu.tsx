import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'
import { shouldHandleNav } from '../../utils/navigation'

export interface MenuItem {
  key: string
  label: JSX.Element | string
  icon?: JSX.Element
  disabled?: boolean
  /** 提供后渲染原生链接而不是按钮 / When set, renders a native link instead of a button */
  href?: string
  target?: string
  rel?: string
  children?: MenuItem[]
}

export interface MenuProps {
  items: MenuItem[]
  selectedKey?: string
  defaultSelectedKey?: string
  onSelect?: (key: string) => void
  /** vertical / inline 支持子菜单展开；horizontal 仅渲染顶层 / vertical and inline expand submenus; horizontal renders the top level only */
  mode?: 'vertical' | 'horizontal' | 'inline'
  /** 导航区的可访问名称，默认 menu / Accessible name of the nav landmark, defaults to menu */
  ariaLabel?: string
  /** 选中项写入的 aria-current，默认 page；传 false 关闭 / aria-current written to the selected item, page by default; pass false to disable */
  ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | false
  /**
   * 当前路径：未传 selectedKey 时按 href 前缀自动匹配选中项（最长匹配优先），
   * 选中项同时得到 aria-current
   * Current path: when selectedKey is absent the item whose href matches by prefix is
   * selected automatically (longest match wins) and receives aria-current.
   */
  currentPath?: string
  /** 自定义路径匹配，默认按 href 前缀匹配 / Custom path matcher; href prefix matching by default */
  matchPath?: (item: MenuItem, currentPath: string) => boolean
  /**
   * 站内跳转拦截：传入后点击带 href 的项会阻止浏览器默认跳转并回调，
   * 由业务交给 @solidjs/router 等客户端路由；修饰键与中键仍然放行
   * In-app navigation interceptor: when provided, clicking an item with href prevents the
   * browser's default navigation and calls back so the consumer can route on the client;
   * modifier keys and middle clicks are still let through.
   */
  onNavigate?: (item: MenuItem, event: MouseEvent) => void
  class?: string
}

/**
 * 菜单：role=menu / menuitem，vertical / inline 支持子菜单。
 * Menu: role=menu / menuitem, with submenu support in vertical and inline modes.
 * 菜单项复用 Button（variant="text"），层级缩进通过 --ew-menu-indent 传给样式。
 * Items reuse Button (variant="text"); nesting indent is passed to CSS via --ew-menu-indent.
 */
export function Menu(props: MenuProps) {
  const [local] = splitProps(props, [
    'items',
    'selectedKey',
    'defaultSelectedKey',
    'onSelect',
    'mode',
    'ariaLabel',
    'ariaCurrent',
    'currentPath',
    'matchPath',
    'onNavigate',
    'class',
  ])
  const [inner, setInner] = createSignal(local.defaultSelectedKey ?? '')
  const [expanded, setExpanded] = createSignal<string[]>([])

  /** 去掉 query / hash，只留路径 / Strip the query and hash, keeping the path only */
  const normalizePath = (path: string) => path.split(/[?#]/)[0]

  const matchesPath = (item: MenuItem, path: string) => {
    if (local.matchPath) return local.matchPath(item, path)
    if (!item.href) return false
    // href 与 currentPath 用同一套规范化，避免 /docs?tab=api 与 /docs 匹配失败
    // Normalise both sides the same way so /docs?tab=api still matches /docs
    const href = normalizePath(item.href).replace(/\/$/, '')
    if (href === '') return path === '/'
    return path === href || path.startsWith(`${href}/`)
  }

  /** 递归找最长 href 匹配项，保证 /docs/api 优先于 /docs / Finds the longest matching href so /docs/api wins over /docs */
  const findMatchedKey = (items: MenuItem[], path: string): string | undefined => {
    let matchedKey: string | undefined
    let matchedLength = -1
    const walk = (list: MenuItem[]) => {
      for (const item of list) {
        if (item.href && item.href.length > matchedLength && matchesPath(item, path)) {
          matchedKey = item.key
          matchedLength = item.href.length
        }
        if (item.children?.length) walk(item.children)
      }
    }
    walk(items)
    return matchedKey
  }

  const selected = createMemo(() => {
    if (local.selectedKey !== undefined) return local.selectedKey
    if (local.currentPath !== undefined) {
      const matched = findMatchedKey(local.items, normalizePath(local.currentPath))
      if (matched !== undefined) return matched
    }
    return inner()
  })

  const mode = () => local.mode ?? 'vertical'
  const nested = () => mode() !== 'horizontal'

  const select = (key: string) => {
    setInner(key)
    local.onSelect?.(key)
  }

  const toggle = (key: string) => {
    setExpanded(prev => (prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]))
  }

  const renderItems = (items: MenuItem[], depth: number) => (
    <ul class="ew-menu__list" classList={{ 'ew-menu__list--nested': depth > 0 }} role="menu">
      <For each={items}>
        {item => {
          const hasChildren = () => nested() && !!item.children?.length
          const open = () => expanded().includes(item.key)
          return (
            <li
              class="ew-menu__entry"
              role="none"
              style={{ '--ew-menu-indent': `${12 + depth * 16}px` }}
            >
              <Button
                variant="text"
                role="menuitem"
                class={cn('ew-menu__item', {
                  'ew-menu__item--active': item.key === selected(),
                  'ew-menu__item--open': hasChildren() && open(),
                })}
                disabled={item.disabled}
                href={item.href}
                target={item.target}
                rel={item.rel}
                aria-expanded={hasChildren() ? open() : undefined}
                aria-current={
                  item.key === selected() && !hasChildren() && local.ariaCurrent !== false
                    ? (local.ariaCurrent ?? 'page')
                    : undefined
                }
                onClick={event => {
                  // 父项只切换展开：配了 onNavigate 时顺带取消默认导航，否则刚展开的子菜单会被整页刷新带走；
                  // 未配置 onNavigate 时保留旧行为（展开 + 浏览器原生跳转），修饰键与其它窗口始终放行
                  // Parent items only toggle: with onNavigate configured the default navigation is also
                  // cancelled, otherwise the fresh submenu disappears on reload; without onNavigate the old
                  // behaviour (toggle plus native navigation) is kept, and modifier keys / other targets always pass
                  if (hasChildren()) {
                    if (item.href && local.onNavigate && shouldHandleNav(event, item.target)) {
                      event.preventDefault()
                    }
                    toggle(item.key)
                    return
                  }
                  // 站内跳转：交给业务路由，选中态由 selectedKey / currentPath 驱动
                  // In-app navigation: hand it to the consumer's router; selection comes from selectedKey / currentPath
                  if (item.href && local.onNavigate && shouldHandleNav(event, item.target)) {
                    event.preventDefault()
                    local.onNavigate(item, event)
                    return
                  }
                  if (!item.children?.length) select(item.key)
                }}
              >
                <Show when={item.icon}>
                  <span class="ew-menu__icon">{item.icon}</span>
                </Show>
                <span class="ew-menu__label">{item.label}</span>
                <Show when={hasChildren()}>
                  <span class="ew-menu__arrow" aria-hidden="true">
                    <Icon name="chevron-right" size="xs" />
                  </span>
                </Show>
              </Button>
              <Show when={hasChildren() && open()}>{renderItems(item.children ?? [], depth + 1)}</Show>
            </li>
          )
        }}
      </For>
    </ul>
  )

  return (
    <nav
      class={cn('ew-menu', `ew-menu--${mode()}`, local.class)}
      aria-label={local.ariaLabel ?? 'menu'}
    >
      {renderItems(local.items, 0)}
    </nav>
  )
}
