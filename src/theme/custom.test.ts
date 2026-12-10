import { describe, expect, it } from 'vitest'
import { customBaseTheme, deriveCustomTheme } from './custom'
import { getPresetTheme } from './themes'

describe('自定义主题推导 / custom theme derivation', () => {
  it('把语义输入映射成核心令牌 / maps the semantic input onto the core tokens', () => {
    const { vars } = deriveCustomTheme({ baseColor: '#2e6fb4' })
    expect(vars['--ew-accent']).toBe('#2e6fb4')
    expect(vars['--ew-paper']).toBeDefined()
    expect(vars['--ew-ink']).toBeDefined()
    expect(vars['--ew-card']).toBeDefined()
    expect(vars['--ew-fill']).toBeDefined()
    expect(vars['--ew-line']).toBeDefined()
    expect(vars['--ew-on-accent']).toMatch(/^#(?:ffffff|111111)$/)
  })

  it('深色底色自动切到深色基底 / a dark base switches to the dark baseline', () => {
    const { scheme, vars } = deriveCustomTheme({ baseColor: '#6bb9a1', background: '#101010' })
    expect(scheme).toBe('dark')
    expect(customBaseTheme(scheme).id).toBe('ink')
    // 未推导的语义色沿用深色基底 / Semantic colors that are not derived come from the dark baseline
    expect(vars['--ew-danger']).toBe(getPresetTheme('ink').vars['--ew-danger'])
    expect(vars['--ew-shadow-sm']).toBe(getPresetTheme('ink').vars['--ew-shadow-sm'])
  })

  it('保留渐变底色，并按渐变色标推导深浅 / keeps the gradient base while deriving the scheme from its stops', () => {
    const { scheme, vars } = deriveCustomTheme({
      baseColor: '#2e6fb4',
      background: 'linear-gradient(135deg, #18191d 0%, #212329 100%)',
    })
    expect(scheme).toBe('dark')
    expect(vars['--ew-paper']).toContain('linear-gradient')
  })

  it('只把相对基底变化的变量列进 overrides / only variables that differ from the baseline land in overrides', () => {
    const { vars, overrides } = deriveCustomTheme({ baseColor: '#c96286' })
    expect(overrides['--ew-accent']).toBe('#c96286')
    expect(overrides['--ew-danger']).toBeUndefined()
    expect(vars['--ew-danger']).toBe(getPresetTheme('classic').vars['--ew-danger'])
    for (const name of Object.keys(overrides)) expect(vars).toHaveProperty(name)
  })
})