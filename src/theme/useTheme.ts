import { createContext, useContext, type Accessor } from 'solid-js'
import type { ThemeMode } from '@ew-color-picker/theme/core'
import type { CustomTheme } from './custom'
import type { Theme } from './themes'

export interface ThemeContextValue {
  /** 当前主题 id：预设 id，或 light / dark / system / custom / Current theme id: a preset id or one of light / dark / system / custom */
  themeId: Accessor<string>
  /** 当前主题定义 */
  theme: Accessor<Theme>
  /** 当前主题的全部变量，宿主可直接取 --ew-paper 铺页面底色 / All variables of the current theme, so hosts can paint with --ew-paper */
  vars: Accessor<Theme['vars']>
  /** 当前主题是否深色，与 data-ew-dark 同步 / Whether the current theme is dark, kept in sync with data-ew-dark */
  isDark: Accessor<boolean>
  /** 当前模式：light / dark / system / custom / Current mode */
  mode: Accessor<ThemeMode>
  /** 全部预设主题 */
  themes: readonly Theme[]
  /** 自定义主题的语义输入，没有时返回 undefined / Semantic input of the custom theme, undefined when unset */
  custom: Accessor<CustomTheme | undefined>
  /** 切换主题：预设 id 或 light / dark / system / custom / Switch theme: a preset id or a light-dark mode */
  setTheme: (id: string) => void
  /** 只切换模式，并清掉预设配色 / Switch the mode only, clearing the preset palette */
  setMode: (mode: ThemeMode) => void
  /** 写入自定义主题的语义输入并切到 custom / Store the custom semantic input and switch to custom */
  setCustom: (custom: CustomTheme) => void
  /** 恢复默认主题并清除自定义输入 / Restore the default theme and drop the custom input */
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