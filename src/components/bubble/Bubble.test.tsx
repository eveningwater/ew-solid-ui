import { render, fireEvent, waitFor } from '@solidjs/testing-library'
import { Bubble } from './Bubble'

describe('Bubble', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染内容与角色标记', () => {
    const { getByText, container } = render(() => <Bubble role="user" content="你好" />)
    expect(getByText('你好')).toBeTruthy()
    expect(container.querySelector('[data-role="user"]')).toBeTruthy()
  })

  it('loading 时展示生成状态并隐藏内容', () => {
    const { getByRole, queryByText } = render(() => <Bubble content="不应展示" loading />)
    expect(getByRole('status', { name: '正在生成回复' })).toBeTruthy()
    expect(queryByText('不应展示')).toBeNull()
  })

  it('copyable 时点击复制按钮写入剪贴板并触发 onCopy', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const onCopy = vi.fn()
    const { getByRole } = render(() => <Bubble content="复制我" copyable onCopy={onCopy} />)

    fireEvent.click(getByRole('button', { name: '复制内容' }))
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith('复制我'))
    expect(writeText).toHaveBeenCalledWith('复制我')
    await waitFor(() => expect(getByRole('button', { name: '已复制' })).toBeTruthy())
  })

  it('typing 按 step 与 interval 逐字输出', () => {
    vi.useFakeTimers()
    const { getByText, queryByText } = render(() => (
      <Bubble content="12345" typing={{ step: 2, interval: 20 }} />
    ))
    expect(queryByText('12345')).toBeNull()

    vi.advanceTimersByTime(40)
    expect(getByText('1234')).toBeTruthy()

    vi.advanceTimersByTime(20)
    expect(getByText('12345')).toBeTruthy()
  })
})
