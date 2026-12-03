import { Show, createSignal, onCleanup, onMount } from 'solid-js'
import type { DocsLayoutProps } from '../theme'
import { Nav } from './Nav'
import { Sidebar } from './Sidebar'
import { Aside, Footer } from './Aside'
import { Search } from './Search'

export type LayoutProps = DocsLayoutProps

const BackTop = () => {
  const [visible, setVisible] = createSignal(false)
  onMount(() => {
    const onScroll = (): void => {
      setVisible(window.scrollY > 480)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onCleanup(() => window.removeEventListener('scroll', onScroll))
  })
  return (
    <Show when={visible()}>
      <button
        type="button"
        class="ew-doc-backtop"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>
    </Show>
  )
}

export const Layout = (props: LayoutProps) => {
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
      <BackTop />
    </div>
  )
}