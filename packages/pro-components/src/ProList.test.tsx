import { fireEvent, render } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { ProList } from './ProList'

const items = [
  { key: 'a', title: 'Alpha', description: 'First template', tags: ['chart'] },
  { key: 'b', title: 'Beta', description: 'Second template', tags: ['form'] },
]

describe('ProList', () => {
  it('渲染头部标题与众格条目', () => {
    const { getByText, container } = render(() => (
      <ProList headerTitle="Templates" dataSource={items} grid={{ column: 2 }} />
    ))
    expect(getByText('Templates')).toBeTruthy()
    expect(getByText('Alpha')).toBeTruthy()
    expect(getByText('Beta')).toBeTruthy()
    expect(container.querySelectorAll('.ew-pro-list__item')).toHaveLength(2)
    expect(container.querySelectorAll('.ew-tag')).toHaveLength(2)
  })

  it('搜索按标题过滤并回调关键词', () => {
    const onSearch = vi.fn()
    const { container, queryByText } = render(() => (
      <ProList searchable dataSource={items} onSearch={onSearch} />
    ))
    const input = container.querySelector('.ew-pro-list__search input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'beta' } })
    expect(onSearch).toHaveBeenCalledWith('beta')
    expect(queryByText('Alpha')).toBeNull()
    expect(queryByText('Beta')).toBeTruthy()
  })

  it('搜索也匹配标签', () => {
    const { container, queryByText } = render(() => <ProList searchable dataSource={items} />)
    const input = container.querySelector('.ew-pro-list__search input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'chart' } })
    expect(queryByText('Alpha')).toBeTruthy()
    expect(queryByText('Beta')).toBeNull()
  })

  it('分页按 pageSize 切分数据', () => {
    const { getByText, queryByText } = render(() => (
      <ProList dataSource={items} pagination={{ pageSize: 1 }} />
    ))
    expect(getByText('Alpha')).toBeTruthy()
    expect(queryByText('Beta')).toBeNull()
  })

  it('empty 文案在无数据时展示', () => {
    const { getByText } = render(() => <ProList dataSource={[]} empty="Nothing here" />)
    expect(getByText('Nothing here')).toBeTruthy()
  })
})
