import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { ThemeProvider } from '../../theme'
import { ThemeSwitcher } from './ThemeSwitcher'

const renderWithProvider = (ui: () => JSX.Element) =>
  render(() => <ThemeProvider defaultTheme="classic">{ui()}</ThemeProvider>)

describe('ThemeSwitcher', () => {
  it('dots 形态渲染每个主题一个圆点，并标记当前主题', () => {
    const { getAllByRole } = renderWithProvider(() => <ThemeSwitcher />)

    const dots = getAllByRole('button')
    expect(dots).toHaveLength(6)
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
})