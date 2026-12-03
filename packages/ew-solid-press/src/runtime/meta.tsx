import { createContext, useContext, type JSX } from 'solid-js'

export interface PageMetaData {
  title: string
  description?: string
}

export type SetPageMeta = (meta: PageMetaData) => void

const PageMetaContext = createContext<SetPageMeta>(() => {})

export const PageMetaProvider = (props: { onChange: SetPageMeta; children: JSX.Element }): JSX.Element => (
  <PageMetaContext.Provider value={props.onChange}>{props.children}</PageMetaContext.Provider>
)

/** 页面级 head：SSG 阶段被 entry-server 收集，浏览器端由 App 同步到 document */
export const PageMeta = (props: PageMetaData): null => {
  const set = useContext(PageMetaContext)
  set({ title: props.title, description: props.description })
  return null
}