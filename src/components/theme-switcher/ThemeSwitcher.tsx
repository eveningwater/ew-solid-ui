import { For, Show, splitProps } from 'solid-js'
import { Button } from '../button'
import { Tabs } from '../tabs'
import { Select } from '../select'
import { useTheme } from '../../theme'
import type { Theme } from '../../theme'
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
  const [local] = splitProps(props, ['variant', 'labels', 'aria-label', 'class', 'onChange'])
  const { themeId, themes, setTheme } = useTheme()
  const t = useLocale()

  const variant = () => local.variant ?? 'dots'
  const label = (theme: Theme) => local.labels?.[theme.id] ?? theme.name
  const accent = (theme: Theme) => theme.vars['--ew-accent'] ?? 'var(--ew-accent)'
  const items = () => themes.map(theme => ({ key: theme.id, label: label(theme) }))
  const options = () => themes.map(theme => ({ label: label(theme), value: theme.id }))

  const choose = (id: string) => {
    if (!themes.some(theme => theme.id === id)) return
    setTheme(id)
    local.onChange?.(id)
  }

  return (
    <div
      class={cn('ew-theme-switcher', `ew-theme-switcher--${variant()}`, local.class)}
      role="group"
      aria-label={local['aria-label'] ?? t.theme.label}
    >
      <Show when={variant() === 'dots'}>
        <For each={themes}>
          {theme => (
            <span
              class="ew-theme-switcher__dot-wrap"
              style={{ '--ew-theme-switcher-dot': accent(theme) }}
            >
              <Button
                variant="ghost"
                size="sm"
                class={cn(
                  'ew-theme-switcher__dot',
                  theme.id === themeId() && 'ew-theme-switcher__dot--active',
                )}
                title={label(theme)}
                aria-label={label(theme)}
                aria-pressed={theme.id === themeId()}
                onClick={() => choose(theme.id)}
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
    </div>
  )
}