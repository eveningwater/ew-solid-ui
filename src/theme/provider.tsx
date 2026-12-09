import { createMemo, createSignal, onMount, type JSX } from 'solid-js'
import { useStorage } from '@ew-color-picker/utils/solid'
import { canUseDOM, resolveElement } from '../utils/dom'
import type { CssVar } from './tokens'
import { DEFAULT_THEME_ID, getPresetTheme, PRESET_THEMES } from './themes'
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

  const initialTheme = (): string => {
    if (props.defaultTheme) return props.defaultTheme
    if (persist()) return storage.manager.getValue() || DEFAULT_THEME_ID
    return DEFAULT_THEME_ID
  }

  const [themeId, setThemeId] = createSignal(initialTheme())
  const theme = createMemo(() => getPresetTheme(themeId()))

  const setTheme = (id: string) => {
    const next = getPresetTheme(id).id
    setThemeId(next)
    applyThemeAttribute(next, props.target)
    if (persist()) setStoredTheme(next)
  }

  const resetTheme = () => {
    setThemeId(DEFAULT_THEME_ID)
    applyThemeAttribute(DEFAULT_THEME_ID, props.target)
    if (persist()) storage.remove()
  }

  onMount(() => applyThemeAttribute(themeId(), props.target))

  const value: ThemeContextValue = {
    themeId,
    theme,
    themes: PRESET_THEMES,
    setTheme,
    resetTheme,
  }

  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>
}
