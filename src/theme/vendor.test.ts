import { describe, expect, it } from 'vitest'
import {
  createThemeManager,
  createThemePanel,
  createThemeSelect,
  createThemeSwitcher,
  createThemeTabs,
  deriveTokens,
  type ThemePreset,
} from './vendor'

let seq = 0
const nextKey = () => `ew-vendor-test-${++seq}`

/** 两组预设，token 直接用本库的 --ew-* 名字 / Two presets whose tokens use the library --ew-* names */
const presets: ThemePreset[] = [
  {
    id: 'classic',
    name: { zh: '经典', en: 'Classic' },
    swatch: ['#f6f2ea', '#8a6b4f', '#2c2620'],
    tokens: { '--ew-accent': '#8a6b4f', '--ew-ink': '#2c2620' },
  },
  {
    id: 'ink',
    name: { zh: '墨夜', en: 'Ink' },
    swatch: ['#18191d', '#6bb9a1', '#f2f4f5'],
    tokens: { '--ew-accent': '#6bb9a1', '--ew-ink': '#f2f4f5' },
    scheme: 'dark',
  },
]

/** 每个用例独立挂载点，token 也写在自己的 host 上，避免污染 document / Isolate mounts and scope tokens to the host */
const mountHost = () => {
  const host = document.createElement('div')
  document.body.appendChild(host)
  return host
}

describe('theme/vendor', () => {
  it('导出 vendor 的三种形态、主入口与核心工具', () => {
    expect(typeof createThemeSwitcher).toBe('function')
    expect(typeof createThemePanel).toBe('function')
    expect(typeof createThemeTabs).toBe('function')
    expect(typeof createThemeSelect).toBe('function')
    expect(typeof createThemeManager).toBe('function')
    expect(typeof deriveTokens).toBe('function')
  })

  it('panel 形态挂载出 vendor DOM，模式与预设都能驱动状态', () => {
    const host = mountHost()
    const panel = createThemePanel({
      el: host,
      themes: presets,
      storageKey: nextKey(),
      target: host,
      locale: 'zh',
    })

    expect(panel.el.classList.contains('ew-theme-switcher--panel')).toBe(true)
    expect(panel.el.querySelector('.ew-theme-switcher__trigger')).toBeTruthy()

    panel.setMode('dark')
    expect(panel.getState().mode).toBe('dark')
    expect(host.getAttribute('data-theme')).toBe('dark')

    // 选中预设后，预设的 token 以行内变量写到 target 上 / A selected preset lands on the target as inline tokens
    panel.setPalette('classic')
    expect(panel.getState().paletteId).toBe('classic')
    expect(host.style.getPropertyValue('--ew-accent')).toBe('#8a6b4f')

    panel.setPalette('ink')
    expect(panel.getState().paletteId).toBe('ink')

    panel.destroy()
    expect(host.querySelector('.ew-theme-switcher')).toBeNull()
  })

  it('tabs / select 形态各自挂载对应的 vendor 控件', () => {
    const tabsHost = mountHost()
    const tabs = createThemeTabs({
      el: tabsHost,
      themes: presets,
      storageKey: nextKey(),
      target: tabsHost,
    })
    expect(tabs.el.classList.contains('ew-theme-switcher--tabs')).toBe(true)
    expect(tabs.el.querySelector('[role="tablist"]')).toBeTruthy()
    tabs.destroy()

    const selectHost = mountHost()
    const select = createThemeSelect({
      el: selectHost,
      themes: presets,
      storageKey: nextKey(),
      target: selectHost,
    })
    expect(select.el.classList.contains('ew-theme-switcher--select')).toBe(true)
    expect(select.el.querySelector('.ew-theme-switcher__select')).toBeTruthy()
    select.destroy()
  })

  it('核心 manager 与 deriveTokens 可直接使用', () => {
    const host = mountHost()
    const manager = createThemeManager({ target: host, storageKey: nextKey() })

    manager.setMode('light')
    expect(manager.getState().mode).toBe('light')
    manager.setCustom({ baseColor: '#ff0000' })
    expect(manager.getState().custom?.baseColor).toBe('#ff0000')
    manager.destroy()

    const tokens = deriveTokens({ baseColor: '#4096ef' })
    expect(Object.keys(tokens).length).toBeGreaterThan(0)
  })
})