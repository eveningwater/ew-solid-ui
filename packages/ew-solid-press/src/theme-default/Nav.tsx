import { For, Show, createSignal, onMount } from 'solid-js'
import { alternateLocalePath, localeLink, normalizePath, useDocs, withBase } from 'ew-solid-press/runtime'

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
    <path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
)

const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2" />
    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
)

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
  </svg>
)

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
)

/**
 * 顶部导航。
 * 说明：默认主题需要在不安装 ew-solid-ui 的项目里也能工作，因此壳层使用原生标签，
 * 样式全部走 --ew-doc-* / --ew-* 令牌回退，不复制组件库的按钮样式。
 */
export const Nav = (props: { onMenu: () => void }) => {
  const docs = useDocs()
  const [dark, setDark] = createSignal(false)
  // 主题可以自定义暗色令牌的 data-theme 取值，默认主题用 dark
  const darkTheme = (): string => docs.themeConfig.darkTheme ?? 'dark'

  onMount(() => {
    setDark(document.documentElement.dataset.theme === darkTheme())
  })

  const toggleTheme = (): void => {
    const next = !dark()
    setDark(next)
    if (next) document.documentElement.dataset.theme = darkTheme()
    else delete document.documentElement.dataset.theme
    try {
      localStorage.setItem('ew-solid-press-theme', next ? 'dark' : 'light')
    } catch {
      /* 忽略隐私模式下的存储异常 */
    }
  }

  const logo = () => docs.themeConfig.logo
  const nav = () => docs.themeConfig.nav ?? []
  /** 站内链接按当前语言补全前缀，避免中文页面点回英文 */
  const href = (link: string): string =>
    link.startsWith('http') ? link : withBase(docs.config.base, localeLink(link, docs.localeBase, docs.config.locales))

  return (
    <header class="ew-doc-nav">
      <div class="ew-doc-nav__inner">
        <button type="button" class="ew-doc-iconbtn ew-doc-nav__menu" aria-label={docs.t('menu')} onClick={props.onMenu}>
          <MenuIcon />
        </button>
        <a class="ew-doc-nav__brand" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
          <Show when={logo()}>
            <img src={withBase(docs.config.base, logo() as string)} alt="" />
          </Show>
          <span>{docs.config.title}</span>
        </a>
        <nav class="ew-doc-nav__links">
          <For each={nav()}>
            {item => (
              <a href={href(item.link)}>
                {item.text}
              </a>
            )}
          </For>
        </nav>
        <div class="ew-doc-nav__actions">
          <For each={docs.config.locales}>
            {locale => (
              <Show when={locale.key !== docs.route?.locale}>
                <a
                  class="ew-doc-nav__locale"
                  href={withBase(
                    docs.config.base,
                    alternateLocalePath(
                      docs.routes,
                      docs.route ?? docs.routes[0],
                      locale.base,
                      docs.localeBase,
                    ),
                  )}
                >
                  {locale.label}
                </a>
              </Show>
            )}
          </For>
          <button type="button" class="ew-doc-iconbtn" aria-label={docs.t('search')} onClick={docs.openSearch}>
            <SearchIcon />
          </button>
          <button type="button" class="ew-doc-iconbtn" aria-label={docs.t('toggleTheme')} onClick={toggleTheme}>
            {dark() ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}

export const isActivePath = (current: string, target: string): boolean =>
  normalizePath(current) === normalizePath(target)