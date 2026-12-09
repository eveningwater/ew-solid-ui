import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { ThemeProvider, useTheme } from './index'

let storageKey = 'ew-ui-theme'
let storageSeq = 0
const customKey = () => `${storageKey}-custom`

/** 读取主题上下文的最小探针 / A minimal probe reading the theme context */
function Probe() {
  const { themeId, theme, customVars, setCustomTheme, setTheme, resetCustomTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme-id">{themeId()}</span>
      <span data-testid="dark">{String(theme().dark)}</span>
      <span data-testid="custom-vars">{JSON.stringify(customVars())}</span>
      <button
        type="button"
        onClick={() => setCustomTheme({ '--ew-accent': '#ff0000', '--ew-paper': '#101010' })}
      >
        apply
      </button>
      <button type="button" onClick={() => setTheme('mint')}>
        preset
      </button>
      <button type="button" onClick={resetCustomTheme}>
        reset-custom
      </button>
    </div>
  )
}

beforeEach(() => {
  // useStorage 的管理器按 key 共享，每个用例换一个 key 才能拿到干净的初值
  // The storage manager is shared by key, so a fresh key per case keeps the initial value clean
  storageKey = `ew-ui-provider-${++storageSeq}`
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-ew-dark')
  document.documentElement.removeAttribute('style')
})

const renderProvider = () =>
  render(() => (
    <ThemeProvider defaultTheme="classic" storageKey={storageKey}>
      <Probe />
    </ThemeProvider>
  ))

describe('ThemeProvider 自定义主题 / custom theme', () => {
  it('setCustomTheme 写入内联变量、推导深色并持久化', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })
    // custom 以 classic 为底，只额外写 4 个自定义变量
    // custom sits on classic and only adds the four custom variables
    expect(document.documentElement.getAttribute('data-theme')).toBe('classic')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('#ff0000')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('#101010')
    // 深色底自动按深色主题处理 / A dark base switches the dark flag on
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(true)
    expect(getByTestId('dark').textContent).toBe('true')

    const stored = JSON.parse(localStorage.getItem(customKey()) ?? 'null')
    expect(stored).toMatchObject({ '--ew-accent': '#ff0000', '--ew-paper': '#101010' })
  })

  it('切回预设时移除自定义内联变量', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))
    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })

    fireEvent.click(getByText('preset'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('mint')
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('mint')
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(false)
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('')
  })

  it('resetCustomTheme 清空自定义值并回到默认主题', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))
    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })

    fireEvent.click(getByText('reset-custom'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('classic')
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('classic')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('')
    expect(localStorage.getItem(customKey())).toBeNull()
    expect(getByTestId('custom-vars').textContent).toBe('null')
  })

  it('忽略白名单外的非法自定义数据', async () => {
    localStorage.setItem(storageKey, 'custom')
    localStorage.setItem(
      customKey(),
      JSON.stringify({ '--ew-accent': 123, '--ew-paper': '#101010', '--ew-unknown': 'x' }),
    )

    const { getByTestId } = render(() => (
      <ThemeProvider storageKey={storageKey}>
        <Probe />
      </ThemeProvider>
    ))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })
    expect(getByTestId('custom-vars').textContent).toBe('{"--ew-paper":"#101010"}')
    // 非法值被丢弃，accent 回落到 classic 基底 / Invalid values are dropped, so accent falls back to the classic base
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('#9a5b33')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('#101010')
  })
})