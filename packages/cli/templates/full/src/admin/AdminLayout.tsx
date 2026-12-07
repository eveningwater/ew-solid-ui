import { Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import {
  Avatar,
  Button,
  DEFAULT_THEME_ID,
  Drawer,
  Dropdown,
  Icon,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  Menu,
  PRESET_THEMES,
  Tabs,
  applyThemeAttribute,
  cn,
  useLocale,
  type BreadcrumbItem,
  type DropdownItem,
  type MenuItem,
} from 'ew-solid-ui'
import { ProLayout } from 'ew-solid-pro'
import type { AdminUser } from './createAuth'

export interface AdminTab {
  key: string
  label: JSX.Element | string
  /** 默认 true；传 false 表示该页签不可关闭 */
  closable?: boolean
}

export interface AdminThemeOption {
  id: string
  label: string
  dark?: boolean
}

export interface AdminLayoutProps {
  title?: JSX.Element | string
  logo?: JSX.Element
  navItems: MenuItem[]
  selectedKey?: string
  defaultSelectedKey?: string
  onNavigate?: (key: string) => void
  breadcrumb?: BreadcrumbItem[]
  /** 顶栏右侧的额外操作 */
  headerExtra?: JSX.Element
  footer?: JSX.Element
  siderWidth?: number
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  siderTheme?: 'light' | 'dark'
  /** 当前用户，提供后右上角渲染头像下拉 */
  user?: AdminUser | null
  userMenuItems?: DropdownItem[]
  onUserAction?: (key: string) => void
  /** 主题候选，默认取组件库内置预设主题 */
  themes?: AdminThemeOption[]
  themeId?: string
  onThemeChange?: (id: string) => void
  /** 多页签：标签栏由调用方维护，布局只负责展示与回调 */
  tabs?: AdminTab[]
  activeTabKey?: string
  defaultActiveTabKey?: string
  onTabChange?: (key: string) => void
  onTabClose?: (key: string) => void
  class?: string
  children?: JSX.Element
}

const MOBILE_QUERY = '(max-width: 767px)'

/**
 * 后台布局：ProLayout 骨架 + 主题切换 + 用户下拉 + 多页签，
 * 移动端自动切换为顶栏 + 抽屉菜单。导航与高亮完全由 props 驱动，不绑定路由。
 */
export function AdminLayout(props: AdminLayoutProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'title',
    'logo',
    'navItems',
    'selectedKey',
    'defaultSelectedKey',
    'onNavigate',
    'breadcrumb',
    'headerExtra',
    'footer',
    'siderWidth',
    'collapsed',
    'onCollapse',
    'siderTheme',
    'user',
    'userMenuItems',
    'onUserAction',
    'themes',
    'themeId',
    'onThemeChange',
    'tabs',
    'activeTabKey',
    'defaultActiveTabKey',
    'onTabChange',
    'onTabClose',
    'class',
    'children',
  ])

  const [mobile, setMobile] = createSignal(false)
  const [menuOpen, setMenuOpen] = createSignal(false)
  const [innerTheme, setInnerTheme] = createSignal(DEFAULT_THEME_ID)

  onMount(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const sync = () => setMobile(query.matches)
    sync()
    query.addEventListener('change', sync)
    onCleanup(() => query.removeEventListener('change', sync))
  })

  const themes = (): AdminThemeOption[] =>
    local.themes ??
    PRESET_THEMES.map(theme => ({ id: theme.id, label: theme.name, dark: theme.dark }))

  const activeTheme = () => local.themeId ?? innerTheme()

  const changeTheme = (id: string) => {
    setInnerTheme(id)
    // 未受控时直接落到 documentElement，单独使用时也能切主题
    if (local.themeId === undefined) applyThemeAttribute(id)
    local.onThemeChange?.(id)
  }

  const themeItems = (): DropdownItem[] =>
    themes().map(theme => ({
      key: theme.id,
      label: theme.label,
      icon: <Icon name={theme.dark ? 'moon' : 'sun'} size="xs" />,
    }))

  const userInitial = () => {
    const name = local.user?.name ?? ''
    return name ? name.slice(0, 1).toUpperCase() : undefined
  }

  const userItems = (): DropdownItem[] =>
    local.userMenuItems ?? [
      { key: 'profile', label: t.admin.profile, icon: <Icon name="user" size="sm" /> },
      { key: 'settings', label: t.admin.settings, icon: <Icon name="settings" size="sm" /> },
      { key: 'divider', label: '', divider: true },
      {
        key: 'signOut',
        label: t.admin.signOut,
        danger: true,
        icon: <Icon name="arrow-right" size="sm" />,
      },
    ]

  const renderActions = () => (
    <div class="ew-admin-layout__actions">
      {local.headerExtra}
      <Show when={themes().length > 1}>
        <Dropdown items={themeItems()} onSelect={changeTheme}>
          <Button variant="ghost" size="sm" aria-label={t.admin.theme} title={t.admin.theme}>
            <Icon
              name={themes().find(theme => theme.id === activeTheme())?.dark ? 'moon' : 'sun'}
              size="sm"
            />
          </Button>
        </Dropdown>
      </Show>
      <Show when={local.user}>
        <Dropdown items={userItems()} onSelect={key => local.onUserAction?.(key)}>
          <Button variant="ghost" size="sm" class="ew-admin-layout__user">
            <Avatar size="sm" src={local.user?.avatar} text={userInitial()} />
            <span class="ew-admin-layout__user-name">{local.user?.name}</span>
            <Icon name="chevron-down" size="xs" />
          </Button>
        </Dropdown>
      </Show>
    </div>
  )

  const renderTabs = () => (
    <Show when={local.tabs?.length}>
      <div class="ew-admin-layout__tabs">
        <Tabs
          type="card"
          closable
          items={(local.tabs ?? []).map(tab => ({
            key: tab.key,
            label: tab.label,
            closable: tab.closable,
          }))}
          activeKey={local.activeTabKey}
          defaultActiveKey={local.defaultActiveTabKey ?? local.tabs?.[0]?.key}
          onChange={key => local.onTabChange?.(key)}
          onClose={key => local.onTabClose?.(key)}
        />
      </div>
    </Show>
  )

  return (
    <Show
      when={!mobile()}
      fallback={
        <Layout class={cn('ew-admin-layout', 'ew-admin-layout--mobile', local.class)}>
          <LayoutHeader class="ew-admin-layout__mobile-header">
            <Button
              variant="ghost"
              size="sm"
              aria-label={t.admin.menu}
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" size="sm" />
            </Button>
            <div class="ew-admin-layout__mobile-brand">
              <Show when={local.logo}>
                <span class="ew-admin-layout__logo">{local.logo}</span>
              </Show>
              <span class="ew-admin-layout__brand-title">{local.title}</span>
            </div>
            {renderActions()}
          </LayoutHeader>

          <LayoutContent class="ew-admin-layout__mobile-content">
            {renderTabs()}
            <div class="ew-admin-layout__body">{local.children}</div>
          </LayoutContent>

          <Show when={local.footer}>
            <LayoutFooter class="ew-admin-layout__footer">{local.footer}</LayoutFooter>
          </Show>

          <Drawer
            open={menuOpen()}
            placement="left"
            size="264px"
            onClose={() => setMenuOpen(false)}
            showClose={false}
          >
            <div class="ew-admin-layout__drawer-brand">
              <Show when={local.logo}>
                <span class="ew-admin-layout__logo">{local.logo}</span>
              </Show>
              <span class="ew-admin-layout__brand-title">{local.title}</span>
            </div>
            <Menu
              mode="inline"
              items={local.navItems}
              selectedKey={local.selectedKey}
              defaultSelectedKey={local.defaultSelectedKey}
              onSelect={key => {
                setMenuOpen(false)
                local.onNavigate?.(key)
              }}
            />
          </Drawer>
        </Layout>
      }
    >
      <ProLayout
        title={local.title}
        logo={local.logo}
        navItems={local.navItems}
        selectedKey={local.selectedKey}
        defaultSelectedKey={local.defaultSelectedKey}
        onNavigate={local.onNavigate}
        breadcrumb={local.breadcrumb}
        headerExtra={renderActions()}
        footer={local.footer}
        siderWidth={local.siderWidth}
        collapsed={local.collapsed}
        onCollapse={local.onCollapse}
        siderTheme={local.siderTheme}
        class={cn('ew-admin-layout', local.class)}
      >
        {renderTabs()}
        <div class="ew-admin-layout__body">{local.children}</div>
      </ProLayout>
    </Show>
  )
}
