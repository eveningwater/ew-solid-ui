import { hydrate, render } from 'solid-js/web'
import config from 'virtual:ew-solid-press/config'
import routes from 'virtual:ew-solid-press/routes'
import * as theme from 'virtual:ew-solid-press/theme'
// 从包入口引用运行时，保证主题包与客户端共享同一份 context 实例
// Import the runtime through the package entry so theme packages and the client share one context instance
import { App, matchRoute, normalizePath, stripBase, type DocsPageModule } from 'ew-solid-press/runtime'

const bootstrap = async (): Promise<void> => {
  const path = normalizePath(stripBase(location.pathname, config.base))
  const route = matchRoute(routes, path) ?? null
  const mod = route?.load ? ((await route.load()) as DocsPageModule) : null
  const root = document.getElementById('app')
  if (!root) return
  const view = () => <App config={config} routes={routes} theme={theme} initial={{ route, mod, path }} />
  // 预渲染页面走 hydration；404 等空壳页面直接渲染
  if (root.firstChild) hydrate(view, root)
  else render(view, root)
}

void bootstrap()