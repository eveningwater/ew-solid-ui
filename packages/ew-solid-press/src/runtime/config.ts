import type { RuntimeConfig, ThemeConfig } from '../types'

/** 合并当前语言的主题配置：语言内未声明的字段沿用顶层 themeConfig */
export const resolveThemeConfig = (config: RuntimeConfig, locale?: string): ThemeConfig => {
  const override = config.locales.find(item => item.key === locale)?.themeConfig
  if (!override || !Object.keys(override).length) return config.themeConfig
  return { ...config.themeConfig, ...override }
}