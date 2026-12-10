import {
  deriveTokens,
  getContrastRatio,
  mixColor,
  type CustomTheme,
  type ThemeScheme,
} from '@ew-color-picker/theme/core'
import { isString, normalizeGradient } from '@ew-color-picker/utils'
import type { CssVar } from './tokens'
import { DEFAULT_THEME_ID, getPresetTheme, type Theme } from './themes'

export type { CustomTheme }

/** 深色基底预设 / Preset used as the dark baseline */
const DARK_BASE_ID = 'ink'

/** 强调色上的前景色候选 / Foreground candidates on top of the accent */
const LIGHT_ON_ACCENT = '#ffffff'
const DARK_ON_ACCENT = '#111111'

/** 自定义主题的推导结果 / Result of deriving a custom theme */
export interface DerivedCustomTheme {
  /** 实际生效的明暗基底 / Effective light-dark scheme */
  scheme: ThemeScheme
  /** 完整变量集合，宿主可直接铺页面 / Complete variable set for hosts to paint with */
  vars: Partial<Record<CssVar, string>>
  /** 相对基底真正被改写的变量，用于内联写入与清理 / Variables that differ from the baseline, written inline and cleaned up */
  overrides: Partial<Record<CssVar, string>>
}

/** 按明暗基底取兜底预设 / Pick the baseline preset for a scheme */
export function customBaseTheme(scheme: ThemeScheme): Theme {
  return getPresetTheme(scheme === 'dark' ? DARK_BASE_ID : DEFAULT_THEME_ID)
}

/** 背景色里是否写了渐变 / Whether the background is written as a gradient */
function isGradientValue(value: string | string[] | undefined): boolean {
  return isString(value) && /gradient\(/i.test(value)
}

/**
 * 由语义输入推导全套 --ew-* 变量。
 * 颜色推导交给 `@ew-color-picker/theme` 的 deriveTokens，这里只做三件事：
 * 把 --ewcp-* 映射到本库的令牌名、补齐它没有的材质令牌、保留渐变原值。
 * Derives the full --ew-* set from the semantic input. Color derivation stays in the vendor
 * deriveTokens; this module only maps --ewcp-* onto library token names, fills the material
 * tokens the vendor does not derive, and keeps gradients intact.
 */
export function deriveCustomTheme(custom: CustomTheme): DerivedCustomTheme {
  // 背景写成渐变时按渐变处理，否则 deriveTokens 会把整串当成非法颜色
  // Treat a gradient background as a gradient, otherwise deriveTokens reads the whole string as an invalid color
  const input: CustomTheme = isGradientValue(custom.background)
    ? { ...custom, background: undefined, backgroundGradient: custom.backgroundGradient ?? custom.background }
    : custom
  const derived = deriveTokens(input)
  const scheme = derived.scheme
  const base = customBaseTheme(scheme)
  const tokens = derived.tokens

  const paper = tokens['--ewcp-color-bg']
  const accent = tokens['--ewcp-color-primary']
  const ink = tokens['--ewcp-color-text']
  const gradient = input.backgroundGradient ? normalizeGradient(input.backgroundGradient) : ''

  const overrides: Partial<Record<CssVar, string>> = {
    '--ew-accent': accent,
    // 强调色的加深色跟随各预设的惯例，统一压暗而不是 vendor 的提亮
    // The strong accent follows the preset convention and darkens instead of the vendor lightening
    '--ew-accent-strong': mixColor(accent, '#000000', 0.22),
    '--ew-accent-soft': mixColor(paper, accent, 0.14),
    '--ew-on-accent':
      getContrastRatio(LIGHT_ON_ACCENT, accent) >= 4.5 ? LIGHT_ON_ACCENT : DARK_ON_ACCENT,
    '--ew-ink': ink,
    '--ew-ink-soft': tokens['--ewcp-color-text-secondary'],
    '--ew-muted': tokens['--ewcp-color-text-tertiary'],
    '--ew-paper': gradient || paper,
    '--ew-card': mixColor(paper, '#ffffff', scheme === 'dark' ? 0.06 : 0.55),
    '--ew-fill': mixColor(paper, ink, 0.05),
    '--ew-fill-strong': mixColor(paper, ink, 0.09),
    '--ew-line': tokens['--ewcp-color-border'],
    '--ew-line-strong': tokens['--ewcp-color-border-hover'],
    '--ew-shadow-md': tokens['--ewcp-shadow-popper'],
  }

  return { scheme, vars: { ...base.vars, ...overrides }, overrides }
}