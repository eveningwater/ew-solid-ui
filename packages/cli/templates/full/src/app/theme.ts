import { createSignal } from 'solid-js'
import { DEFAULT_THEME_ID, PRESET_THEMES, applyThemeAttribute } from 'ew-solid-ui'
import { readStorage, writeStorage } from '@/data/persist'

const STORAGE_KEY = 'ew-full-theme'

/** 主题候选：直接使用组件库内置预设主题 */
export const themeOptions = PRESET_THEMES.map(theme => ({
  id: theme.id,
  label: theme.name,
  dark: theme.dark,
}))

const [themeId, setThemeIdSignal] = createSignal(readStorage(STORAGE_KEY, DEFAULT_THEME_ID))

export { themeId }

export function setTheme(id: string) {
  setThemeIdSignal(id)
  applyThemeAttribute(id)
  writeStorage(STORAGE_KEY, id)
}

/** 启动时恢复主题 */
export function initTheme() {
  const id = readStorage(STORAGE_KEY, DEFAULT_THEME_ID)
  setThemeIdSignal(id)
  applyThemeAttribute(id)
}