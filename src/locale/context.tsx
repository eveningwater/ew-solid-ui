import { createContext, useContext, type JSX } from 'solid-js'
import { zhCN } from './zh-CN'
import type { LocaleMessages } from './types'

const LocaleContext = createContext<LocaleMessages>(zhCN)

export interface LocaleProviderProps {
  /** 语言包，默认 zhCN；传入 enUS 即切换英文 */
  locale?: LocaleMessages
  children: JSX.Element
}

/** 组件文案 Provider：包在应用根节点，所有组件默认走这里的语言包 */
export function LocaleProvider(props: LocaleProviderProps) {
  return (
    <LocaleContext.Provider value={props.locale ?? zhCN}>
      {props.children}
    </LocaleContext.Provider>
  )
}

/** 读取当前语言包；未包 Provider 时返回中文默认值 */
export function useLocale(): LocaleMessages {
  return useContext(LocaleContext)
}
