import { createContext, useContext, type JSX } from 'solid-js'
import type { RouteRecord, RuntimeConfig, ThemeConfig } from '../types'
import type { Translate } from './i18n'

export interface DocsContextValue {
  config: RuntimeConfig
  routes: RouteRecord[]
  route: RouteRecord | null
  currentPath: string
  lang: string
  localeBase: string
  /** 当前语言生效的主题配置（顶层 themeConfig 与 locales[key].themeConfig 合并） */
  themeConfig: ThemeConfig
  t: Translate
  navigate: (href: string) => void
  openSearch: () => void
}

const DocsContext = createContext<DocsContextValue>()

export const DocsProvider = (props: { value: DocsContextValue; children: JSX.Element }): JSX.Element => (
  <DocsContext.Provider value={props.value}>{props.children}</DocsContext.Provider>
)

export const useDocs = (): DocsContextValue => {
  const context = useContext(DocsContext)
  if (!context) throw new Error('[ew-solid-press] useDocs must be used inside <DocsProvider>')
  return context
}

/** 可选读取：没有 DocsProvider 时返回 null，供可独立使用的运行时组件降级 */
export const useDocsOptional = (): DocsContextValue | null => useContext(DocsContext) ?? null