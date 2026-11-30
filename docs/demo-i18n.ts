import { createContext, useContext } from 'solid-js'
import type { Lang } from './types'

/**
 * 文档站语言上下文：英文优先（默认），中文次之。
 * 示例组件通过 useDocT 读取当前语言，保证演示区文案跟随站点语言切换。
 */
export const DocLangContext = createContext<() => Lang>(() => 'en' as Lang)

/** 当前文档站语言 */
export const useDocLang = (): Lang => useContext(DocLangContext)()

/** 示例文案：英文在前、中文在后，返回当前语言对应的字符串 */
export const useDocT = (): ((en: string, zh: string) => string) => {
  const lang = useContext(DocLangContext)
  return (en, zh) => (lang() === 'zh' ? zh : en)
}
