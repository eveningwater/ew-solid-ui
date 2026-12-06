import { Show, createEffect, createSignal, on, onCleanup, onMount } from 'solid-js'
import type { DocsLayoutProps } from 'ew-solid-press'
import { Aside, MobileMenu, Search, Sidebar } from 'ew-solid-press/theme-default'
import { useDocs } from 'ew-solid-press/runtime'
import { Footer } from './Footer'
import { Nav } from './Nav'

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

export const Layout = (props: DocsLayoutProps) => {
  const docs = useDocs()
  const [menuOpen, setMenuOpen] = createSignal(false)
  const hasSidebar = (): boolean => props.showSidebar !== false
  const hasAside = (): boolean => props.showAside !== false && Boolean(props.toc?.length)
  const closeMenu = (): void => {
    setMenuOpen(false)
  }

  // 路由切换（含点击抽屉里的链接）后自动收起
  createEffect(on(() => docs.currentPath, closeMenu, { defer: true }))

  // Esc 关闭与滚动锁都涉及 document，注册和清理必须留在 onMount 内，否则 SSR 预渲染会报 document is not defined
  onMount(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)
    createEffect(() => {
      document.documentElement.classList.toggle('ew-doc-menu-locked', menuOpen())
    })
    onCleanup(() => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('ew-doc-menu-locked')
    })
  })

  return (
    <div class="ew-doc-shell">
      <Nav menuOpen={menuOpen()} onMenu={() => setMenuOpen(value => !value)} />
      <div
        class="ew-doc-body"
        classList={{
          'no-sidebar': !hasSidebar(),
          'no-aside': !hasAside(),
        }}
      >
        <Show when={hasSidebar()}>
          <Sidebar />
        </Show>
        <main class="ew-doc-main">{props.children}</main>
        <Show when={hasAside()}>
          <Aside items={props.toc ?? []} />
        </Show>
      </div>
      <Footer />
      <MobileMenu open={menuOpen()} showSidebar={hasSidebar()} onClose={closeMenu} />
      <Search open={props.searchOpen} onClose={props.onCloseSearch} />
      <BackTop />
    </div>
  )
}