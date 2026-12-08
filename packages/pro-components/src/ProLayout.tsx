import { Show, splitProps, type JSX } from 'solid-js'
import {
  Breadcrumb,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Menu,
  cn,
  type BreadcrumbItem,
  type MenuItem,
} from 'ew-solid-ui'

export interface ProLayoutProps {
  /** 侧栏品牌区标题 */
  title?: JSX.Element | string
  logo?: JSX.Element
  navItems: MenuItem[]
  selectedKey?: string
  defaultSelectedKey?: string
  onNavigate?: (key: string) => void
  /** 头部面包屑 */
  breadcrumb?: BreadcrumbItem[]
  /** 头部右侧操作区 */
  headerExtra?: JSX.Element
  footer?: JSX.Element
  siderWidth?: number
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  siderTheme?: 'light' | 'dark'
  /** 裸内容区：去掉默认内边距 / Bare content area: drops the default padding */
  contentBare?: boolean
  /** 内容区类名 / Class for the content area */
  contentClass?: string
  /** 内容区内联样式 / Inline styles for the content area */
  contentStyle?: JSX.CSSProperties
  class?: string
  children?: JSX.Element
}

/** 高级布局：侧栏导航 + 顶栏面包屑 + 内容区，全部复用 Layout 系列组件 */
export function ProLayout(props: ProLayoutProps) {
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
    'contentBare',
    'contentClass',
    'contentStyle',
    'class',
    'children',
  ])

  return (
    <Layout
      hasSider
      class={cn('ew-pro-layout', local.siderTheme === 'dark' && 'ew-pro-layout--dark-sider', local.class)}
    >
      <LayoutSider
        width={local.siderWidth}
        collapsible
        collapsed={local.collapsed}
        onCollapse={local.onCollapse}
        theme={local.siderTheme}
      >
        <Show when={local.logo || local.title !== undefined}>
          <div class="ew-pro-layout__brand">
            <Show when={local.logo}>
              <span class="ew-pro-layout__logo">{local.logo}</span>
            </Show>
            <span class="ew-pro-layout__brand-title">{local.title}</span>
          </div>
        </Show>
        <Menu
          mode="inline"
          items={local.navItems}
          selectedKey={local.selectedKey}
          defaultSelectedKey={local.defaultSelectedKey}
          onSelect={local.onNavigate}
        />
      </LayoutSider>

      <Layout class="ew-pro-layout__main">
        <LayoutHeader class="ew-pro-layout__header">
          <Show
            when={local.breadcrumb?.length ? local.breadcrumb : undefined}
            fallback={<span class="ew-pro-layout__header-title">{local.title}</span>}
          >
            {items => <Breadcrumb items={items()} />}
          </Show>
          <Show when={local.headerExtra}>
            <div class="ew-pro-layout__header-extra">{local.headerExtra}</div>
          </Show>
        </LayoutHeader>

        <LayoutContent
          bare={local.contentBare}
          class={cn('ew-pro-layout__content', local.contentClass)}
          style={local.contentStyle}
        >
          {local.children}
        </LayoutContent>

        <Show when={local.footer}>
          <LayoutFooter class="ew-pro-layout__footer">{local.footer}</LayoutFooter>
        </Show>
      </Layout>
    </Layout>
  )
}
