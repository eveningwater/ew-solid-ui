import { createSignal, onCleanup, onMount } from 'solid-js'
import { isFunction, isString } from '@ew-color-picker/utils'
import {
  createThemeSwitcher,
  type CustomTheme,
  type ThemeMode,
  type ThemeState,
  type ThemeSwitcherInstance,
  type ThemeSwitcherOptions,
} from '@ew-color-picker/theme'

/** 切换器工厂，可换成按需子入口，如 createThemeTabs / Switcher factory, e.g. createThemeTabs */
export type ThemeSwitcherFactory = (options: ThemeSwitcherOptions) => ThemeSwitcherInstance

/** 默认作用域类：ewcp-scope 提供基础变量，ewcp-theme-scope 承载切换器样式 / Default scopes: ewcp-scope for base tokens, ewcp-theme-scope for switcher styles */
const DEFAULT_SCOPE_CLASS = 'ewcp-scope ewcp-theme-scope'

export interface UseThemeSwitcherOptions extends Omit<ThemeSwitcherOptions, 'el' | 'target'> {
  /** 挂载点；不传时挂到返回的 el ref 上 / Mount target; defaults to the returned el ref */
  el?: string | HTMLElement
  /** 变量作用域，支持函数以便在 ref 之后再取值 / Token scope; a getter lets the ref set the element first */
  target?: ThemeSwitcherOptions['target'] | (() => HTMLElement | undefined)
  /**
   * 作用域类名，默认 'ewcp-scope ewcp-theme-scope'；传 false 关闭。
   * Scope classes, defaults to 'ewcp-scope ewcp-theme-scope'; pass false to disable.
   */
  scopeClass?: string | false
  /** 自定义工厂，缺省用 createThemeSwitcher / Custom factory, defaults to createThemeSwitcher */
  create?: ThemeSwitcherFactory
}

export interface UseThemeSwitcherReturn {
  /** 传给 Solid 的 ref / Pass to a Solid ref */
  el: (element: HTMLElement) => void
  /** 切换器实例 / Switcher instance */
  instance: () => ThemeSwitcherInstance | null
  /** 主题状态快照 / Theme state snapshot */
  state: () => ThemeState | null
  /** 当前模式 / Current mode */
  mode: () => ThemeMode | undefined
  /** 实际生效的明暗基底 / Effective light-dark scheme */
  resolved: () => ThemeState['resolved'] | undefined
  setMode: (mode: ThemeMode) => void
  setPalette: (paletteId: string | null) => void
  setCustom: (custom: Partial<CustomTheme>) => void
  reset: () => void
  /** 手动销毁，组件卸载时也会自动销毁 / Manual teardown, also done on unmount */
  destroy: () => void
}

/**
 * Solid 版主题切换器适配：复用 `@ew-color-picker/theme` 的模式管理、系统偏好与
 * 持久化，把 vendor 的 tabs / select / panel 形态挂到 ref 上，对齐官方 react / vue hooks。
 * Solid adapter for the vendor theme switcher: reuses `@ew-color-picker/theme` for mode,
 * system preference and persistence, mounts the vendor tabs / select / panel UI on a ref,
 * and mirrors the official react / vue hooks.
 *
 * 注意：它管理的是 vendor 的 `--ewcp-*` 令牌（颜色选择器等组件），本库自带主题仍是
 * `--ew-*` + ThemeProvider；两者互不影响，需要同源时把 target 指到同一个宿主。
 * Note: this controls the vendor `--ewcp-*` tokens (color picker and friends); the library's
 * own `--ew-*` themes stay in ThemeProvider. Point target at the same host to align them.
 */
export function useThemeSwitcher(options: UseThemeSwitcherOptions = {}): UseThemeSwitcherReturn {
  const [instance, setInstance] = createSignal<ThemeSwitcherInstance | null>(null)
  const [state, setState] = createSignal<ThemeState | null>(null)
  let container: HTMLElement | undefined
  let scopedEl: HTMLElement | undefined
  let unsubscribe: (() => void) | undefined
  let addedScopes: string[] = []
  let disposed = false

  const resolveElement = (el: string | HTMLElement) => {
    if (!isString(el)) return el
    return (document.querySelector(el) as HTMLElement | null) ?? undefined
  }

  const mount = (target?: string | HTMLElement) => {
    if (disposed || instance()) return
    const source = target ?? container ?? options.el
    if (!source) return
    const element = resolveElement(source)
    if (!element) return

    scopedEl = element
    const scopes =
      options.scopeClass === false
        ? []
        : (options.scopeClass ?? DEFAULT_SCOPE_CLASS).split(/\s+/).filter(Boolean)
    addedScopes = scopes.filter(name => !element.classList.contains(name))
    element.classList.add(...addedScopes)

    const {
      el: _el,
      target: targetOption,
      scopeClass: _scopeClass,
      create,
      onChange,
      ...rest
    } = options

    const next = (create ?? createThemeSwitcher)({
      ...rest,
      el: element,
      target: isFunction(targetOption) ? targetOption() : targetOption,
      onChange: nextState => {
        setState(nextState)
        onChange?.(nextState)
      },
    })

    setInstance(next)
    setState(next.getState())
    unsubscribe = next.subscribe(setState)
  }

  const cleanup = () => {
    unsubscribe?.()
    unsubscribe = undefined
    instance()?.destroy()
    setInstance(null)
    setState(null)
    if (scopedEl && addedScopes.length) scopedEl.classList.remove(...addedScopes)
    addedScopes = []
    scopedEl = undefined
  }

  const destroy = () => {
    disposed = true
    cleanup()
  }

  const el = (element: HTMLElement) => {
    if (!element) return
    container = element
    mount(element)
  }

  onMount(() => {
    if (options.el) mount(options.el)
  })

  onCleanup(() => {
    disposed = true
    cleanup()
  })

  return {
    el,
    instance,
    state,
    mode: () => state()?.mode,
    resolved: () => state()?.resolved,
    setMode: mode => instance()?.setMode(mode),
    setPalette: paletteId => instance()?.setPalette(paletteId),
    setCustom: custom => instance()?.setCustom(custom),
    reset: () => instance()?.reset(),
    destroy,
  }
}