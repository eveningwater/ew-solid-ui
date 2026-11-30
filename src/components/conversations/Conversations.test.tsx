import { render, fireEvent } from '@solidjs/testing-library'
import { Conversations } from './Conversations'

const items = [
  { key: 'a', label: '会话 A' },
  { key: 'b', label: '会话 B' },
]

describe('Conversations', () => {
  it('渲染会话列表并响应选择', () => {
    const onActiveChange = vi.fn()
    const { getByText } = render(() => (
      <Conversations items={items} onActiveChange={onActiveChange} />
    ))

    expect(getByText('会话 A')).toBeTruthy()
    fireEvent.click(getByText('会话 A'))
    expect(onActiveChange).toHaveBeenCalledWith('a')
  })

  it('groupable 时按分组渲染组标题', () => {
    const { getByText } = render(() => (
      <Conversations
        groupable
        items={[
          { key: 'a', label: '会话 A', group: '今天' },
          { key: 'b', label: '会话 B', group: '昨天' },
        ]}
      />
    ))
    expect(getByText('今天')).toBeTruthy()
    expect(getByText('昨天')).toBeTruthy()
  })

  it('无数据时渲染空状态', () => {
    const { getByText } = render(() => <Conversations items={[]} />)
    expect(getByText('暂无数据')).toBeTruthy()
  })

  it('disabled 的会话不触发选择', () => {
    const onActiveChange = vi.fn()
    const { getByText } = render(() => (
      <Conversations
        items={[{ key: 'a', label: '会话 A', disabled: true }]}
        onActiveChange={onActiveChange}
      />
    ))

    fireEvent.click(getByText('会话 A'))
    expect(onActiveChange).not.toHaveBeenCalled()
  })
})
