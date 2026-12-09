import { createContext, useContext, type Accessor } from 'solid-js'
import type { CssVar } from './tokens'
import type { Theme } from './themes'

export interface ThemeContextValue {
  /** 当前主题 id */
  themeId: Accessor<string>
  /** 当前主题定义 */
  theme: Accessor<Theme>
  /** 全部预设主题 */
  themes: readonly Theme[]
  /** 自定义主题的变量，没有自定义时返回 null / Variables of the custom theme, null when unset */
  customVars: Accessor<Partial<Record<CssVar, string>> | null>
  /** 切换主题并持久化 */
  setTheme: (id: string) => void
  /** 合并自定义变量、持久化并切到自定义主题 / Merge custom variables, persist them and switch to the custom theme */
  setCustomTheme: (vars: Partial<Record<CssVar, string>>) => void
  /** 清空自定义变量并回到默认主题 / Clear the custom variables and return to the default theme */
  resetCustomTheme: () => void
  /** 恢复默认主题并清除持久化 */
  resetTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue>()

/**
 * 读取当前主题上下文。
 * 必须在 <ThemeProvider> 内部使用，否则抛出明确错误，避免静默失效。
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('[ew-solid-ui] useTheme() 必须在 <ThemeProvider> 内部使用')
  }
  return ctx
}
