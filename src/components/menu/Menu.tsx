import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'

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
    'class',
  ])
  const [inner, setInner] = createSignal(local.defaultSelectedKey ?? '')
  const [expanded, setExpanded] = createSignal<string[]>([])

  const selected = () => local.selectedKey ?? inner()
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
                onClick={() => {
                  if (hasChildren()) toggle(item.key)
                  else if (!item.children?.length) select(item.key)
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
