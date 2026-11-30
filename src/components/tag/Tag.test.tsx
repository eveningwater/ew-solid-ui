import { fireEvent, render } from '@solidjs/testing-library'
import { Tag } from './Tag'

describe('Tag', () => {
  it('渲染标签内容', () => {
    const { getByText } = render(() => <Tag tone="success">已完成</Tag>)
    expect(getByText('已完成')).toBeTruthy()
  })

  it('closable 时点击关闭移除标签并回调 onClose', () => {
    const onClose = vi.fn()
    const { getByRole, queryByText } = render(() => (
      <Tag closable onClose={onClose}>
        可关闭
      </Tag>
    ))
    fireEvent.click(getByRole('button', { name: '移除标签' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(queryByText('可关闭')).toBeNull()
  })

  it('checkable 时点击切换选中状态并回调 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Tag checkable checked={false} onChange={onChange}>
        可选标签
      </Tag>
    ))
    const tag = getByRole('checkbox')
    expect(tag.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(tag)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('checkable 时支持 Enter / 空格键切换', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Tag checkable checked onChange={onChange}>
        可选标签
      </Tag>
    ))
    const tag = getByRole('checkbox')
    expect(tag.getAttribute('aria-checked')).toBe('true')
    fireEvent.keyDown(tag, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(false)
    fireEvent.keyDown(tag, { key: ' ' })
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})
