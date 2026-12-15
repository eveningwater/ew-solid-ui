import { For, Show, createSignal, lazy, splitProps } from 'solid-js'
import type { ThemeMode } from '@ew-color-picker/theme/core'
import { isNumber } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Popover } from '../popover'
import { Tabs } from '../tabs'
import { Select } from '../select'
import {
  CUSTOM_THEME_ID,
  DEFAULT_THEME_ID,
  getPresetTheme,
  useTheme,
  type CustomTheme,
  type Theme,
} from '../../theme'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 形态：圆点、标签页、下拉 / Variants: dots, tabs, select */
export type ThemeSwitcherVariant = 'dots' | 'tabs' | 'select'

/** 自定义主题面板里的取色字段 / Color fields of the custom panel */
type CustomField = 'baseColor' | 'textColor' | 'background'

const CUSTOM_FIELDS: CustomField[] = ['baseColor', 'textColor', 'background']
const MODES: ThemeMode[] = ['light', 'dark', 'system', 'custom']
const HEX = /^#[0-9a-f]{6}$/i
/** 圆点尺寸预设，与样式表默认值 18px 对齐 / Dot size presets, aligned with the 18px stylesheet default */
const SIZES: Record<'sm' | 'md' | 'lg', string> = { sm: '14px', md: '18px', lg: '22px' }

/**
 * 取色器依赖体积较大，且只有自定义面板会用到：改为按需加载，
 * custom={false} 或未展开面板时不会把取色器打进首屏包。
 * The picker is large and only the custom panel needs it, so load it on demand; with
 * custom={false} or a closed panel it stays out of the first paint bundle.
 */
const LazyColorPicker = lazy(() =>
  import('../color-picker').then(module => ({ default: module.ColorPicker })),
)

export interface ThemeSwitcherProps {
  /** 形态，默认 dots / Variant, defaults to dots */
  variant?: ThemeSwitcherVariant
  /** 覆盖主题显示名，默认取主题自带的 name / Override theme labels; defaults to each theme's name */
  labels?: Record<string, string>
  /** 可访问名称，默认取 locale 中的 "主题" / Accessible name, defaults to the locale "Theme" copy */
  'aria-label'?: string
  /** 是否显示自定义主题入口，默认 true / Show the custom theme entry, defaults to true */
  custom?: boolean
  /**
   * 圆点尺寸：预设 sm 14 / md 18 / lg 22，或直接给数字（px）；
   * 不传时沿用样式表里的 --ew-theme-switcher-size 默认值
   * Dot size: presets sm 14 / md 18 / lg 22, or a number in px; the stylesheet default of
   * --ew-theme-switcher-size is kept when omitted.
   */
  size?: 'sm' | 'md' | 'lg' | number
  class?: string
  onChange?: (id: string) => void
}

/** 纯色才交给取色器，渐变底色回落到 classic / Only solid colors go into the picker; gradient bases fall back to classic */
const solidColor = (value: string | undefined, fallbackVar: string): string => {
  if (value && HEX.test(value)) return value
  return getPresetTheme(DEFAULT_THEME_ID).vars[fallbackVar as '--ew-accent'] ?? ''
}

/**
 * 主题切换器：读取 ThemeProvider 的主题列表与模式并切换，不重复维护主题数据。
 * Theme switcher: reads the theme list and mode from ThemeProvider and switches them, owning no theme data.
 * 它面向本库的 --ew-* 主题；vendor 的 --ewcp-* 明暗模式请用 useThemeSwitcher。
 * It drives the library --ew-* themes; use useThemeSwitcher for the vendor --ewcp-* light-dark modes.
 * 必须在 <ThemeProvider> 内使用，未提供主题上下文时会抛出明确错误。
 * Must be rendered inside <ThemeProvider>; a missing theme context throws an explicit error.
 */
export function ThemeSwitcher(props: ThemeSwitcherProps) {
  const [local] = splitProps(props, [
    'variant',
    'labels',
    'aria-label',
    'custom',
    'size',
    'class',
    'onChange',
  ])
  const { themeId, theme, themes, mode, custom, setTheme, setMode, setCustom, resetTheme } =
    useTheme()
  const t = useLocale()
  const [customOpen, setCustomOpen] = createSignal(false)

  const variant = () => local.variant ?? 'dots'
  const showCustom = () => local.custom !== false
  /** 尺寸变量：只在显式传入时覆盖样式表默认值 / Size variable: overrides the stylesheet default only when explicitly set */
  const sizeVar = () => {
    const size = local.size
    if (size === undefined) return undefined
    return isNumber(size) ? `${size}px` : SIZES[size]
  }
  const label = (theme: Theme) => local.labels?.[theme.id] ?? theme.name
  const accent = (theme: Theme) => theme.vars['--ew-accent'] ?? 'var(--ew-accent)'
  const items = () => themes.map(theme => ({ key: theme.id, label: label(theme) }))
  const options = () => themes.map(theme => ({ label: label(theme), value: theme.id }))

  const modeLabel = (value: ThemeMode) => {
    if (value === 'light') return t.theme.light
    if (value === 'dark') return t.theme.dark
    if (value === 'system') return t.theme.system
    return t.theme.custom
  }

  const fieldLabel = (field: CustomField) => {
    if (field === 'baseColor') return t.theme.accent
    if (field === 'textColor') return t.theme.ink
    return t.theme.paper
  }

  const choose = (id: string) => {
    if (!themes.some(theme => theme.id === id)) return
    setTheme(id)
    local.onChange?.(id)
  }

  const chooseMode = (value: ThemeMode) => {
    setMode(value)
    local.onChange?.(value)
  }

  /** 用当前主题的颜色播一份自定义输入，保证一打开就能接着调 / Seed the custom input from the current theme so edits start from what is on screen */
  const seed = (): CustomTheme => ({
    baseColor: solidColor(theme().vars['--ew-accent'], '--ew-accent'),
    background: solidColor(theme().vars['--ew-paper'], '--ew-paper'),
    textColor: solidColor(theme().vars['--ew-ink'], '--ew-ink'),
  })

  /** 面板里每个色值的当前值：优先取自定义输入 / Current color of a row: the custom input first */
  const fieldValue = (field: CustomField) => {
    const input = custom()
    const current =
      field === 'baseColor'
        ? input?.baseColor
        : field === 'textColor'
          ? input?.textColor
          : input?.background
    const fallbackVar =
      field === 'baseColor' ? '--ew-accent' : field === 'textColor' ? '--ew-ink' : '--ew-paper'
    return solidColor(current, fallbackVar)
  }

  const changeCustom = (field: CustomField, value: string) => {
    setCustom({ ...(custom() ?? seed()), [field]: value })
  }

  const resetCustom = () => {
    resetTheme()
    setCustomOpen(false)
  }

  return (
    <div
      class={cn('ew-theme-switcher', `ew-theme-switcher--${variant()}`, local.class)}
      role="group"
      aria-label={local['aria-label'] ?? t.theme.label}
      style={{ '--ew-theme-switcher-size': sizeVar() }}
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
          onOpenChange={setCustomOpen}
          content={
            <div class="ew-theme-switcher__custom-panel">
              <div class="ew-theme-switcher__modes" role="group" aria-label={t.theme.mode}>
                <For each={MODES}>
                  {value => (
                    <Button
                      variant="ghost"
                      size="sm"
                      class={cn(
                        'ew-theme-switcher__mode',
                        mode() === value && 'ew-theme-switcher__mode--active',
                      )}
                      aria-pressed={mode() === value}
                      onClick={() => chooseMode(value)}
                    >
                      {modeLabel(value)}
                    </Button>
                  )}
                </For>
              </div>
              <Show when={mode() === CUSTOM_THEME_ID}>
                <For each={CUSTOM_FIELDS}>
                  {field => (
                    <div class="ew-theme-switcher__custom-row">
                      <span class="ew-theme-switcher__custom-label">{fieldLabel(field)}</span>
                      <LazyColorPicker
                        class="ew-theme-switcher__custom-color"
                        value={fieldValue(field)}
                        onChange={value => changeCustom(field, value)}
                      />
                    </div>
                  )}
                </For>
              </Show>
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