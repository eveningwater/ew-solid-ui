import { render, fireEvent } from '@solidjs/testing-library'
import { BubbleList } from './BubbleList'
import type { BubbleItem } from './BubbleList'

const items: BubbleItem[] = [
  { key: '1', role: 'user', content: '第一条消息' },
  { key: '2', role: 'assistant', content: '第二条消息' },
]

describe('BubbleList', () => {
  it('按顺序渲染所有消息', () => {
    const { getByText, container } = render(() => <BubbleList items={items} />)
    expect(getByText('第一条消息')).toBeTruthy()
    expect(getByText('第二条消息')).toBeTruthy()
    expect(container.querySelectorAll('[data-role]').length).toBe(2)
  })

  it('roles 预设生效，单条消息上的配置优先', () => {
    const { getAllByText, getByText } = render(() => (
      <BubbleList
        items={[
          { key: 'a', role: 'assistant', content: '预设头像' },
          { key: 'b', role: 'assistant', content: '覆盖头像', avatar: <span>ME</span> },
        ]}
        roles={{ assistant: { avatar: <span>AI</span> } }}
      />
    ))
    expect(getAllByText('AI').length).toBe(1)
    expect(getByText('ME')).toBeTruthy()
  })

  it('上滚后展示「回到底部」，点击后收起', () => {
    const { container, getByText, queryByText } = render(() => <BubbleList items={items} />)
    const el = container.querySelector('.ew-bubble-list') as HTMLDivElement

    Object.defineProperty(el, 'scrollHeight', { configurable: true, value: 1000 })
    Object.defineProperty(el, 'clientHeight', { configurable: true, value: 200 })
    Object.defineProperty(el, 'scrollTop', { configurable: true, writable: true, value: 0 })
    el.scrollTo = vi.fn()

    fireEvent.scroll(el)
    const backButton = getByText('回到底部')
    expect(backButton).toBeTruthy()

    fireEvent.click(backButton)
    expect(queryByText('回到底部')).toBeNull()
    expect(el.scrollTo).toHaveBeenCalled()
  })
})
