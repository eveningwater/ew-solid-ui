declare module 'virtual:ew-solid-press/config' {
  import type { RuntimeConfig } from '../types'
  const config: RuntimeConfig
  export default config
}

declare module 'virtual:ew-solid-press/routes' {
  import type { RouteRecord } from '../types'
  const routes: RouteRecord[]
  export default routes
}

declare module 'virtual:ew-solid-press/demos' {
  export const loadDemoModule: (name: string) => (() => Promise<{ default: unknown }>) | undefined
  export const demoSource: (name: string) => string
  /** 构建期高亮好的示例源码，直接插入 <code> */
  export const demoHighlighted: (name: string) => string
}

declare module 'virtual:ew-solid-press/theme' {
  import type { Component } from 'solid-js'
  import type { DocsLayoutProps, DocsPageProps } from '../theme'
  export const Layout: Component<DocsLayoutProps>
  export const DocPage: Component<DocsPageProps>
  export const PageLayout: Component<DocsPageProps>
  export const ComponentPage: Component<DocsPageProps>
  export const Home: Component<DocsPageProps>
  export const NotFound: Component
}