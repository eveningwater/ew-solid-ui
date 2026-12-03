import { Show, createSignal } from 'solid-js'
import { BackTop } from 'ew-solid-ui'
import type { DocsLayoutProps } from 'ew-solid-docs/runtime'
import { Nav } from './Nav'
import { Sidebar } from './Sidebar'
import { Aside, Footer } from './Aside'
import { Search } from './Search'

/** 页面骨架：顶部导航 + 侧栏 + 正文 + 大纲 + 页脚，回到顶部交给 ew-solid-ui 的 BackTop */
export const Layout = (props: DocsLayoutProps) => {
  const [menuOpen, setMenuOpen] = createSignal(false)

  return (
    <div class="ew-doc-shell">
      <Nav onMenu={() => setMenuOpen(value => !value)} />
      <div class="ew-doc-body" classList={{ 'is-menu-open': menuOpen() }}>
        <Show when={props.showSidebar !== false}>
          <Sidebar />
        </Show>
        <main class="ew-doc-main">{props.children}</main>
        <Show when={props.showAside !== false && props.toc?.length}>
          <Aside items={props.toc ?? []} />
        </Show>
      </div>
      <Footer />
      <Search open={props.searchOpen} onClose={props.onCloseSearch} />
      <BackTop visibilityHeight={480} />
    </div>
  )
}