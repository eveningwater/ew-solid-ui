import { render, fireEvent } from '@solidjs/testing-library'
import { Suggestion } from './Suggestion'

describe('Suggestion', () => {
  it('渲染所有快捷回复', () => {
    const { getByText } = render(() => (
      <Suggestion items={[{ key: 'a', label: '继续' }, { key: 'b', label: '换个说法' }]} />
    ))

    expect(getByText('继续')).toBeTruthy()
    expect(getByText('换个说法')).toBeTruthy()
  })

  it('点击建议回调携带 item', () => {
    const onSelect = vi.fn()
    const item = { key: 'a', label: '继续', value: '请继续' }
    const { getByText } = render(() => <Suggestion items={[item]} onSelect={onSelect} />)

    fireEvent.click(getByText('继续'))
    expect(onSelect).toHaveBeenCalledWith(item)
  })

  it('disabled 的建议不触发选择', () => {
    const onSelect = vi.fn()
    const { getByText } = render(() => (
      <Suggestion items={[{ key: 'a', label: '不可用', disabled: true }]} onSelect={onSelect} />
    ))

    fireEvent.click(getByText('不可用'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('超出 maxVisible 的条目收进「更多」浮层', () => {
    const { getByText, queryByText } = render(() => (
      <Suggestion
        maxVisible={2}
        items={[
          { key: 'a', label: '建议一' },
          { key: 'b', label: '建议二' },
          { key: 'c', label: '建议三' },
        ]}
      />
    ))

    expect(getByText('建议一')).toBeTruthy()
    expect(getByText('建议二')).toBeTruthy()
    expect(queryByText('建议三')).toBeNull()
    expect(getByText('更多')).toBeTruthy()
  })
})
