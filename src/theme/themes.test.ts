import { describe, expect, it } from 'vitest'
import { cssVars } from './tokens'
import { DEFAULT_THEME_ID, getPresetTheme, isPresetTheme, PRESET_THEMES, THEME_IDS } from './themes'

describe('预设主题 / preset themes', () => {
  it('包含 6 套主题且 id 唯一 / has six themes with unique ids', () => {
    expect(PRESET_THEMES).toHaveLength(6)
    expect(new Set(THEME_IDS).size).toBe(THEME_IDS.length)
    expect(isPresetTheme('glass')).toBe(true)
  })

  it('琉璃主题声明基础色与玻璃令牌 / glass declares base colors and glass tokens', () => {
    const glass = getPresetTheme('glass')
    expect(glass.name).toBe('琉璃')
    expect(glass.dark).toBe(false)
    expect(glass.vars['--ew-paper']).toContain('linear-gradient')
    expect(glass.vars['--ew-glass-blur']).toBeDefined()
    expect(glass.vars['--ew-glass-surface']).toBeDefined()
  })

  it('主题变量名都在 CssVar 中 / every theme variable is a known CssVar', () => {
    const known = new Set<string>(cssVars)
    for (const theme of PRESET_THEMES) {
      for (const name of Object.keys(theme.vars)) expect(known.has(name)).toBe(true)
    }
  })

  it('未知主题回退到默认主题 / unknown ids fall back to the default theme', () => {
    expect(getPresetTheme('missing').id).toBe(DEFAULT_THEME_ID)
  })
})