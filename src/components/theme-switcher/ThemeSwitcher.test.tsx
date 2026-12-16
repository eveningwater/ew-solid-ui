import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { ThemeProvider } from '../../theme'
import { ThemeSwitcher } from './ThemeSwitcher'

const STORAGE_KEY = 'ew-ui-theme'

let storageKey = STORAGE_KEY
let storageSeq = 0

const renderWithProvider = (ui: () => JSX.Element) =>
  render(() => (
    <ThemeProvider defaultTheme="classic" storageKey={storageKey}>
      {ui()}
    </ThemeProvider>
  ))

beforeEach(() => {
  storageKey = `${STORAGE_KEY}-${++storageSeq}`
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-ew-dark')
  document.documentElement.removeAttribute('style')
})

describe('ThemeSwitcher', () => {
  it('dots 形态渲染每个主题一个圆点，并标记当前主题', () => {
    const { getAllByRole } = renderWithProvider(() => <ThemeSwitcher />)

    // 6 个预设 + 末尾的自定义入口 / Six presets plus the custom entry at the end
    const dots = getAllByRole('button')
    expect(dots).toHaveLength(7)
    expect(dots[0].getAttribute('aria-pressed')).toBe('true')
    expect(dots[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('点击圆点切换主题并同步 data-theme', () => {
    const onChange = vi.fn()
    const { getAllByRole } = renderWithProvider(() => <ThemeSwitcher onChange={onChange} />)

    fireEvent.click(getAllByRole('button')[1])

    expect(onChange).toHaveBeenCalledWith('ink')
    expect(getAllByRole('button')[1].getAttribute('aria-pressed')).toBe('true')
    expect(document.documentElement.getAttribute('data-theme')).toBe('ink')
  })

  it('tabs 形态复用 Tabs 的 role=tab 与键盘语义', () => {
    const { getAllByRole } = renderWithProvider(() => <ThemeSwitcher variant="tabs" />)

    const tabs = getAllByRole('tab')
    expect(tabs).toHaveLength(6)
    fireEvent.click(tabs[2])
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
    expect(document.documentElement.getAttribute('data-theme')).toBe('mint')
  })

  it('labels 覆盖主题显示名', () => {
    const { getByRole } = renderWithProvider(() => (
      <ThemeSwitcher labels={{ classic: 'Classic' }} />
    ))

    expect(getByRole('button', { name: 'Classic' })).toBeTruthy()
  })

  it('预设之后追加自定义入口', () => {
    const { getAllByRole, getByRole } = renderWithProvider(() => <ThemeSwitcher />)

    const buttons = getAllByRole('button')
    expect(buttons).toHaveLength(7)
    expect(buttons[6].getAttribute('aria-label')).toBe('自定义')
    expect(buttons[6].className).toContain('ew-theme-switcher__custom')
    expect(getByRole('button', { name: '自定义' })).toBe(buttons[6])
  })

  it('custom={false} 时不渲染自定义入口', () => {
    const { getAllByRole, queryByRole } = renderWithProvider(() => (
      <ThemeSwitcher custom={false} />
    ))

    expect(getAllByRole('button')).toHaveLength(6)
    expect(queryByRole('button', { name: '自定义' })).toBeNull()
  })

  it('展开面板提供四种模式，未进入自定义时不渲染取色器', async () => {
    const { getByRole } = renderWithProvider(() => <ThemeSwitcher />)

    await fireEvent.click(getByRole('button', { name: '自定义' }))

    await waitFor(() => {
      expect(document.querySelectorAll('.ew-theme-switcher__mode')).toHaveLength(4)
    })
    const labels = [...document.querySelectorAll('.ew-theme-switcher__mode')].map(
      node => node.textContent,
    )
    expect(labels).toEqual(['浅色', '深色', '跟随系统', '自定义'])
    expect(document.querySelectorAll('.ew-color-field')).toHaveLength(0)
  })

  it('选自定义模式后按当前主题播色值并持久化语义输入', async () => {
    const onChange = vi.fn()
    const { getByRole } = renderWithProvider(() => <ThemeSwitcher onChange={onChange} />)

    await fireEvent.click(getByRole('button', { name: '自定义' }))
    await waitFor(() => {
      expect(document.querySelectorAll('.ew-theme-switcher__mode')).toHaveLength(4)
    })
    // 面板第 4 个模式按钮就是「自定义」/ The fourth mode button in the panel is "Custom"
    fireEvent.click(document.querySelectorAll('.ew-theme-switcher__mode')[3] as HTMLElement)

    await waitFor(() => {
      expect(document.querySelectorAll('.ew-color-field')).toHaveLength(3)
    })
    expect(onChange).toHaveBeenCalledWith('custom')
    const swatch = document.querySelector('.ewcp-color-picker-box') as HTMLElement
    expect(swatch.style.backgroundColor).toMatch(/#9a5b33|rgb\(154, 91, 51\)/)
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    expect(stored).toMatchObject({
      mode: 'custom',
      custom: { baseColor: '#9a5b33', background: '#f6f2ea', textColor: '#26221e' },
    })
  })

  it('切到深色模式后面板跟随、加内联变量', async () => {
    const { getByRole } = renderWithProvider(() => <ThemeSwitcher />)

    await fireEvent.click(getByRole('button', { name: '自定义' }))
    await waitFor(() => {
      expect(document.querySelectorAll('.ew-theme-switcher__mode')).toHaveLength(4)
    })
    fireEvent.click(document.querySelectorAll('.ew-theme-switcher__mode')[1] as HTMLElement)

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-theme')).toBe('ink')
    })
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(true)
  })

  it('重置后面板关闭、内联变量清空并回到默认主题', async () => {
    const { getByRole } = renderWithProvider(() => <ThemeSwitcher />)

    await fireEvent.click(getByRole('button', { name: '自定义' }))
    await waitFor(() => {
      expect(document.querySelectorAll('.ew-theme-switcher__mode')).toHaveLength(4)
    })
    fireEvent.click(document.querySelectorAll('.ew-theme-switcher__mode')[0] as HTMLElement)

    // 面板内容渲染在 body 上的浮层里，直接用 DOM 查询而不是 render 容器的查询
    // The panel lives in the popper on body, so query the DOM instead of the render container
    fireEvent.click(document.querySelector('.ew-theme-switcher__custom-reset') as HTMLElement)

    await waitFor(() => {
      expect(document.querySelector('.ewcp-tooltip--visible')).toBeNull()
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('classic')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('')
    expect(getByRole('button', { name: '自定义' }).getAttribute('aria-pressed')).toBe('false')
  })

  it('size 写入 --ew-theme-switcher-size，不传时不写', () => {
    const preset = renderWithProvider(() => <ThemeSwitcher size="sm" />)
    const presetRoot = preset.container.firstElementChild as HTMLElement
    expect(presetRoot.style.getPropertyValue('--ew-theme-switcher-size')).toBe('14px')

    const numeric = renderWithProvider(() => <ThemeSwitcher size={20} />)
    const numericRoot = numeric.container.firstElementChild as HTMLElement
    expect(numericRoot.style.getPropertyValue('--ew-theme-switcher-size')).toBe('20px')

    const fallback = renderWithProvider(() => <ThemeSwitcher />)
    const fallbackRoot = fallback.container.firstElementChild as HTMLElement
    expect(fallbackRoot.style.getPropertyValue('--ew-theme-switcher-size')).toBe('')
  })
})