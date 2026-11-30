import { render, fireEvent } from '@solidjs/testing-library'
import { Prompts } from './Prompts'

describe('Prompts', () => {
  it('渲染标题、标签与描述', () => {
    const { getByText } = render(() => (
      <Prompts
        title="试试这些提示词"
        items={[
          { key: 'a', label: '写一段文案', description: '生成营销文案' },
          { key: 'b', label: '总结文档' },
        ]}
      />
    ))

    expect(getByText('试试这些提示词')).toBeTruthy()
    expect(getByText('写一段文案')).toBeTruthy()
    expect(getByText('生成营销文案')).toBeTruthy()
    expect(getByText('总结文档')).toBeTruthy()
  })

  it('点击提示词回调携带完整 item', () => {
    const onItemClick = vi.fn()
    const item = { key: 'a', label: '写一段文案', description: '生成营销文案' }
    const { getByText } = render(() => (
      <Prompts items={[item]} onItemClick={onItemClick} />
    ))

    fireEvent.click(getByText('写一段文案'))
    expect(onItemClick).toHaveBeenCalledWith(item)
  })

  it('disabled 的提示词不触发点击', () => {
    const onItemClick = vi.fn()
    const { getByText } = render(() => (
      <Prompts items={[{ key: 'a', label: '不可用', disabled: true }]} onItemClick={onItemClick} />
    ))

    fireEvent.click(getByText('不可用'))
    expect(onItemClick).not.toHaveBeenCalled()
  })
})
