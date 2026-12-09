import { createMemo, createSignal, onMount, type JSX } from 'solid-js'
import { useStorage } from '@ew-color-picker/utils/solid'
import { canUseDOM, resolveElement } from '../utils/dom'
import type { CssVar } from './tokens'
import {
  buildCustomTheme,
  CUSTOM_THEME_ID,
  CUSTOM_THEME_VARS,
  DEFAULT_THEME_ID,
  getPresetTheme,
  PRESET_THEMES,
  type Theme,
} from './themes'
import { ThemeContext, type ThemeContextValue } from './useTheme'

const DEFAULT_STORAGE_KEY = 'ew-ui-theme'

export interface ThemeProviderProps {
  children: JSX.Element
  /** 初始主题 id，优先级最高；不传则读 localStorage，再回退到 classic */
  defaultTheme?: string
  /** localStorage key，默认 ew-ui-theme（避免多应用共用组件库时串号） */
  storageKey?: string
  /** 主题属性写到的元素，默认 document.documentElement */
  target?: string | HTMLElement | (() => HTMLElement | undefined)
  /** 是否持久化到 localStorage，默认 true */
  persist?: boolean
}

function resolveTarget(target: ThemeProviderProps['target']): HTMLElement | undefined {
  const el = resolveElement(target)
  if (el) return el
  return canUseDOM() ? document.documentElement : undefined
}

/** 把主题应用到目标元素：只切 data-theme / data-ew-dark 两个属性 */
export function applyThemeAttribute(id: string, target?: ThemeProviderProps['target']): void {
  const el = resolveTarget(target)
  if (!el) return
  const theme = getPresetTheme(id)
  el.setAttribute('data-theme', theme.id)
  if (theme.dark) el.setAttribute('data-ew-dark', '')
  else el.removeAttribute('data-ew-dark')
}

/** 运行时覆写单个 CSS 变量（自定义主题的高级用法） */
export function setCssVar(name: CssVar, value: string, target?: HTMLElement): void {
  const el = target ?? resolveTarget(undefined)
  el?.style.setProperty(name, value)
}

/** 批量覆写 CSS 变量 */
export function setCssVars(vars: Partial<Record<CssVar, string>>, target?: HTMLElement): void {
  for (const [name, value] of Object.entries(vars)) {
    if (value !== undefined) setCssVar(name as CssVar, value, target)
  }
}

/** 移除运行时覆写的 CSS 变量，回落到主题里的值 */
export function removeCssVar(name: CssVar, target?: HTMLElement): void {
  const el = target ?? resolveTarget(undefined)
  el?.style.removeProperty(name)
}

/** 只保留自定义变量白名单内的字符串值，其余数据忽略 / Keep only string values inside the custom-variable whitelist */
function sanitizeCustomVars(
  vars: Partial<Record<CssVar, string>> | null | undefined,
): Partial<Record<CssVar, string>> | null {
  if (!vars || typeof vars !== 'object') return null
  const next: Partial<Record<CssVar, string>> = {}
  for (const name of CUSTOM_THEME_VARS) {
    const value = (vars as Record<string, unknown>)[name]
    if (typeof value === 'string' && value) next[name] = value
  }
  return Object.keys(next).length > 0 ? next : null
}

/**
 * 把主题应用到目标元素：预设只切 data-theme / data-ew-dark，
 * 自定义主题先以 classic 为底拿到基础令牌，再逐个写入自定义变量。
 * Applies a theme to the target element: presets only switch data-theme / data-ew-dark,
 * while the custom theme starts from classic for the base tokens and then writes its variables.
 */
function applyTheme(theme: Theme, target?: ThemeProviderProps['target']): void {
  const el = resolveTarget(target)
  if (!el) return
  if (theme.id === CUSTOM_THEME_ID) {
    el.setAttribute('data-theme', DEFAULT_THEME_ID)
    for (const name of CUSTOM_THEME_VARS) {
      const value = theme.vars[name]
      if (value) setCssVar(name, value, el)
      else removeCssVar(name, el)
    }
  } else {
    el.setAttribute('data-theme', theme.id)
    // 切回预设时清掉之前写入的自定义内联变量 / Drop the inline custom variables once a preset takes over
    for (const name of CUSTOM_THEME_VARS) removeCssVar(name, el)
  }
  if (theme.dark) el.setAttribute('data-ew-dark', '')
  else el.removeAttribute('data-ew-dark')
}

/**
 * 主题容器：只负责给目标元素加 data-theme 属性，
 * 变量值的覆写由 styles/themes.css 完成，组件选择器零改动。
 */
export function ThemeProvider(props: ThemeProviderProps) {
  const storageKey = () => props.storageKey ?? DEFAULT_STORAGE_KEY
  const persist = () => props.persist !== false
  // Solid 适配器返回 [信号, setter, actions]；读初值走 actions.manager，避免依赖其失真的元组类型
  const [, setStoredTheme, storage] = useStorage<string>(storageKey(), DEFAULT_THEME_ID, {
    parse: 'auto',
  })
  // 自定义变量单独一个 key，读取时过滤白名单外的数据 / Custom variables live under their own key and are sanitized on read
  const [storedCustomVars, setStoredCustomVars, customStorage] = useStorage<
    Partial<Record<CssVar, string>> | null
  >(`${storageKey()}-custom`, null, { parse: 'json' })

  const initialTheme = (): string => {
    if (props.defaultTheme) return props.defaultTheme
    if (persist()) return storage.manager.getValue() || DEFAULT_THEME_ID
    return DEFAULT_THEME_ID
  }

  const [themeId, setThemeId] = createSignal(initialTheme())
  const customVars = () => sanitizeCustomVars(storedCustomVars())
  /** 按 id 求主题定义：custom 由当前自定义变量推导，其余走预设 / Resolve a theme by id: custom is derived from the stored variables, others are presets */
  const resolveTheme = (id: string): Theme =>
    id === CUSTOM_THEME_ID ? buildCustomTheme(customVars() ?? {}) : getPresetTheme(id)
  const theme = createMemo(() => resolveTheme(themeId()))

  const setTheme = (id: string) => {
    const next = id === CUSTOM_THEME_ID ? CUSTOM_THEME_ID : getPresetTheme(id).id
    setThemeId(next)
    applyTheme(resolveTheme(next), props.target)
    if (persist()) setStoredTheme(next)
  }

  const setCustomTheme = (vars: Partial<Record<CssVar, string>>) => {
    const merged = { ...(customVars() ?? {}), ...(sanitizeCustomVars(vars) ?? {}) }
    setStoredCustomVars(merged)
    setThemeId(CUSTOM_THEME_ID)
    applyTheme(buildCustomTheme(merged), props.target)
    if (persist()) setStoredTheme(CUSTOM_THEME_ID)
  }

  const resetCustomTheme = () => {
    customStorage.remove()
    setThemeId(DEFAULT_THEME_ID)
    applyTheme(getPresetTheme(DEFAULT_THEME_ID), props.target)
    if (persist()) setStoredTheme(DEFAULT_THEME_ID)
  }

  const resetTheme = () => {
    setThemeId(DEFAULT_THEME_ID)
    applyTheme(getPresetTheme(DEFAULT_THEME_ID), props.target)
    if (persist()) storage.remove()
  }

  onMount(() => applyTheme(resolveTheme(themeId()), props.target))

  const value: ThemeContextValue = {
    themeId,
    theme,
    themes: PRESET_THEMES,
    customVars,
    setTheme,
    setCustomTheme,
    resetCustomTheme,
    resetTheme,
  }

  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>
}
