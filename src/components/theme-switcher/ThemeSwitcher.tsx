import { For, Show, createSignal, splitProps } from 'solid-js'
import { Button } from '../button'
import { ColorPicker } from '../color-picker'
import { Popover } from '../popover'
import { Tabs } from '../tabs'
import { Select } from '../select'
import {
  CUSTOM_THEME_ID,
  CUSTOM_THEME_VARS,
  DEFAULT_THEME_ID,
  getPresetTheme,
  useTheme,
} from '../../theme'
import type { CssVar, Theme } from '../../theme'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 形态：圆点、标签页、下拉 / Variants: dots, tabs, select */
export type ThemeSwitcherVariant = 'dots' | 'tabs' | 'select'

export interface ThemeSwitcherProps {
  /** 形态，默认 dots / Variant, defaults to dots */
  variant?: ThemeSwitcherVariant
  /** 覆盖主题显示名，默认取主题自带的 name / Override theme labels; defaults to each theme's name */
  labels?: Record<string, string>
  /** 可访问名称，默认取 locale 中的 "主题" / Accessible name, defaults to the locale "Theme" copy */
  'aria-label'?: string
  /** 是否显示自定义主题入口，默认 true / Show the custom theme entry, defaults to true */
  custom?: boolean
  class?: string
  onChange?: (id: string) => void
}

/**
 * 主题切换器：读取 ThemeProvider 的主题列表并切换，不重复维护主题数据。
 * Theme switcher: reads the theme list from ThemeProvider and switches it, owning no theme data.
 * 它面向本库的 --ew-* 主题；vendor 的 --ewcp-* 明暗模式请用 useThemeSwitcher。
 * It drives the library --ew-* themes; use useThemeSwitcher for the vendor --ewcp-* light-dark modes.
 * 必须在 <ThemeProvider> 内使用，未提供主题上下文时会抛出明确错误。
 * Must be rendered inside <ThemeProvider>; a missing theme context throws an explicit error.
 */
export function ThemeSwitcher(props: ThemeSwitcherProps) {
  const [local] = splitProps(props, ['variant', 'labels', 'aria-label', 'custom', 'class', 'onChange'])
  const { themeId, theme, themes, customVars, setTheme, setCustomTheme, resetCustomTheme } =
    useTheme()
  const t = useLocale()
  const [customOpen, setCustomOpen] = createSignal(false)

  const variant = () => local.variant ?? 'dots'
  const showCustom = () => local.custom !== false
  const label = (theme: Theme) => local.labels?.[theme.id] ?? theme.name
  const accent = (theme: Theme) => theme.vars['--ew-accent'] ?? 'var(--ew-accent)'
  const items = () => themes.map(theme => ({ key: theme.id, label: label(theme) }))
  const options = () => themes.map(theme => ({ label: label(theme), value: theme.id }))

  /** 自定义面板的 4 个标签，随 locale 切换 / The four labels of the custom panel, following the locale */
  const customLabel = (name: CssVar) => {
    if (name === '--ew-accent') return t.theme.accent
    if (name === '--ew-paper') return t.theme.paper
    if (name === '--ew-card') return t.theme.card
    return t.theme.ink
  }

  const choose = (id: string) => {
    if (!themes.some(theme => theme.id === id)) return
    setTheme(id)
    local.onChange?.(id)
  }

  /**
   * 取色器只接受纯色：琉璃等主题的底色是渐变，遇到非 hex 回退到 classic 同名变量，
   * 避免把渐变字符串塞进 ColorPicker。
   * The picker only takes solid colors: themes such as glass use a gradient background, so
   * non-hex values fall back to the classic variable instead of leaking into ColorPicker.
   */
  const pickerValue = (name: CssVar) => {
    const value = theme().vars[name]
    if (value && /^#[0-9a-f]{6}$/i.test(value)) return value
    return getPresetTheme(DEFAULT_THEME_ID).vars[name] ?? ''
  }

  /** 面板里每个色值的当前值：优先取已保存的自定义值 / Current color of a row: stored custom value first */
  const customValue = (name: CssVar) => customVars()?.[name] ?? pickerValue(name)

  // 打开面板时若还没有自定义值，用当前主题的 4 个变量作为初始值，主题立即切到 custom
  // When the panel opens without stored custom values, seed them from the current theme so it switches to custom
  const toggleCustom = (open: boolean) => {
    if (open) {
      if (!customVars()) {
        const initial: Partial<Record<CssVar, string>> = {}
        for (const name of CUSTOM_THEME_VARS) {
          const value = pickerValue(name)
          if (value) initial[name] = value
        }
        setCustomTheme(initial)
        local.onChange?.(CUSTOM_THEME_ID)
      } else if (themeId() !== CUSTOM_THEME_ID) {
        // 已有自定义值但当前停在预设：切回自定义，保证面板内的改动立刻可见
        // Stored values exist but a preset is active: switch back so edits are visible immediately
        setTheme(CUSTOM_THEME_ID)
        local.onChange?.(CUSTOM_THEME_ID)
      }
    }
    setCustomOpen(open)
  }

  const changeCustom = (name: CssVar, value: string) => {
    setCustomTheme({ ...(customVars() ?? {}), [name]: value })
  }

  const resetCustom = () => {
    resetCustomTheme()
    setCustomOpen(false)
  }

  return (
    <div
      class={cn('ew-theme-switcher', `ew-theme-switcher--${variant()}`, local.class)}
      role="group"
      aria-label={local['aria-label'] ?? t.theme.label}
    >
      <Show when={variant() === 'dots'}>
        <For each={themes}>
          {item => (
            <span
              class="ew-theme-switcher__dot-wrap"
              style={{ '--ew-theme-switcher-dot': accent(item) }}
            >
              <Button
                variant="ghost"
                size="sm"
                class={cn(
                  'ew-theme-switcher__dot',
                  item.id === themeId() && 'ew-theme-switcher__dot--active',
                )}
                title={label(item)}
                aria-label={label(item)}
                aria-pressed={item.id === themeId()}
                onClick={() => choose(item.id)}
              />
            </span>
          )}
        </For>
      </Show>
      <Show when={variant() === 'tabs'}>
        <Tabs items={items()} activeKey={themeId()} onChange={choose} />
      </Show>
      <Show when={variant() === 'select'}>
        <Select
          class="ew-theme-switcher__select"
          value={themeId()}
          options={options()}
          onSelect={choose}
        />
      </Show>
      <Show when={showCustom()}>
        <Popover
          trigger="click"
          placement="bottom"
          open={customOpen()}
          onOpenChange={toggleCustom}
          content={
            <div class="ew-theme-switcher__custom-panel">
              <For each={CUSTOM_THEME_VARS}>
                {name => (
                  <div class="ew-theme-switcher__custom-row">
                    <span class="ew-theme-switcher__custom-label">{customLabel(name)}</span>
                    <ColorPicker
                      class="ew-theme-switcher__custom-color"
                      value={customValue(name)}
                      onChange={value => changeCustom(name, value)}
                    />
                  </div>
                )}
              </For>
              <Button
                variant="ghost"
                size="sm"
                class="ew-theme-switcher__custom-reset"
                onClick={resetCustom}
              >
                {t.theme.reset}
              </Button>
            </div>
          }
        >
          <Button
            variant="ghost"
            size="sm"
            class={cn(
              'ew-theme-switcher__custom',
              themeId() === CUSTOM_THEME_ID && 'ew-theme-switcher__custom--active',
            )}
            title={t.theme.custom}
            aria-label={t.theme.custom}
            aria-pressed={themeId() === CUSTOM_THEME_ID}
          />
        </Popover>
      </Show>
    </div>
  )
}