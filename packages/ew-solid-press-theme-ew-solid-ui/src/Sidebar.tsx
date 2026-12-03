import { For, Show, createMemo } from 'solid-js'
import { useDocs, withBase, type SidebarItem } from 'ew-solid-press/runtime'
import { isActivePath } from './Nav'

const titleCase = (value: string): string =>
  value
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

/** 相对语言前缀的路径，用于匹配 themeConfig.sidebar 的 key */
export const relativeToLocale = (path: string, localeBase: string): string => {
  if (localeBase === '/') return path
  if (!path.startsWith(localeBase)) return path
  return `/${path.slice(localeBase.length).replace(/^\/+/, '')}`.replace(/\/+$/, '') || '/'
}

/** 侧栏：语义化链接 + 令牌样式，选中态由路由决定 */
export const Sidebar = () => {
  const docs = useDocs()

  const autoItems = (): SidebarItem[] => {
    const groups = new Map<string, SidebarItem[]>()
    for (const route of docs.routes) {
      if (route.locale !== docs.route?.locale) continue
      const relative = relativeToLocale(route.path, docs.localeBase)
      if (relative === '/') continue
      const segment = relative.split('/').filter(Boolean)[0]
      const list = groups.get(segment) ?? []
      list.push({ text: route.title ?? titleCase(segment), link: route.path })
      groups.set(segment, list)
    }
    return [...groups.entries()].map(([segment, items]) => ({ text: titleCase(segment), items }))
  }

  const items = createMemo<SidebarItem[]>(() => {
    const configured = docs.config.themeConfig.sidebar ?? {}
    const relative = relativeToLocale(docs.currentPath, docs.localeBase)
    const keys = Object.keys(configured).sort((a, b) => b.length - a.length)
    const matched = keys.find(
      key => relative.startsWith(key.replace(/\/+$/, '') + '/') || relative === key.replace(/\/+$/, ''),
    )
    const value = matched ? configured[matched] : undefined
    if (!value || value === 'auto') return autoItems()
    return value
  })

  const renderItems = (list: SidebarItem[], depth = 0) => (
    <For each={list}>
      {item => (
        <li class="ew-doc-navitem" classList={{ [`ew-doc-navitem--depth-${depth}`]: depth > 0 }}>
          <Show when={item.link} fallback={<span class="ew-doc-navitem__group">{item.text}</span>}>
            <a
              class="ew-doc-navitem__link"
              classList={{ 'is-active': item.link ? isActivePath(docs.currentPath, item.link) : false }}
              href={withBase(docs.config.base, item.link as string)}
            >
              {item.text}
            </a>
          </Show>
          <Show when={item.items?.length}>
            <ul class="ew-doc-navlist ew-doc-navlist--nested">
              {renderItems(item.items as SidebarItem[], depth + 1)}
            </ul>
          </Show>
        </li>
      )}
    </For>
  )

  return (
    <aside class="ew-doc-sidebar">
      <nav aria-label="Sidebar">
        <ul class="ew-doc-navlist">{renderItems(items())}</ul>
      </nav>
    </aside>
  )
}