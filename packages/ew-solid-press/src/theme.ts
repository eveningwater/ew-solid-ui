import type { Component, JSX } from 'solid-js'
import type { DocsPageModule, RouteRecord, TocItem } from './types'

/** 主题 Layout 的入参，宿主 App 负责传入 */
export interface DocsLayoutProps {
  /** 当前页面的标题大纲 */
  toc?: TocItem[]
  showSidebar?: boolean
  showAside?: boolean
  searchOpen: boolean
  onOpenSearch: () => void
  onCloseSearch: () => void
  children: JSX.Element
}

/** 主题页面组件的入参：路由记录 + 已加载的页面模块 */
export interface DocsPageProps {
  route: RouteRecord
  mod: DocsPageModule
}

/**
 * 主题契约：主题包导出这些组件即可被 ew-solid-press 接管渲染。
 * 内置默认主题与 ew-solid-ui 主题都实现同一份契约。
 * Theme contract: a theme package only needs to export these components and
 * ew-solid-press will render with them. Both the built-in default theme and the
 * ew-solid-ui theme implement the same contract.
 */
export interface DocsTheme {
  Layout: Component<DocsLayoutProps>
  DocPage: Component<DocsPageProps>
  PageLayout: Component<DocsPageProps>
  ComponentPage: Component<DocsPageProps>
  Home: Component<DocsPageProps>
  NotFound: Component
}