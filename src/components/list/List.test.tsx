import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { List } from './List'

const data = ['一', '二', '三', '四', '五']

describe('List', () => {
  it('渲染头部、尾部与全部条目', () => {
    const { container, getByText } = render(() => (
      <List header="团队成员" footer="共 5 位成员" dataSource={data} />
    ))

    expect(getByText('团队成员')).toBeTruthy()
    expect(getByText('共 5 位成员')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(5)
    expect(getByText('三')).toBeTruthy()
  })

  it('分页只渲染当前页条目，翻页后展示下一页', () => {
    const onChange = vi.fn()
    const { container, getByRole, queryByText, getByText } = render(() => (
      <List dataSource={data} pagination={{ pageSize: 3, onChange }} />
    ))

    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(3)
    expect(getByText('一')).toBeTruthy()
    expect(queryByText('四')).toBeNull()

    fireEvent.click(getByRole('button', { name: '下一页' }))
    expect(onChange).toHaveBeenCalledWith(2, 3)
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(2)
    expect(getByText('四')).toBeTruthy()
    expect(getByText('五')).toBeTruthy()
  })

  it('loading 时渲染骨架屏而不渲染条目', () => {
    const { container } = render(() => <List loading dataSource={data} />)

    expect(container.querySelector('.ew-list__loading')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(0)
  })

  it('空数据时展示自定义空状态', () => {
    const { container, getByText } = render(() => (
      <List dataSource={[]} empty="没有匹配成员" />
    ))

    expect(getByText('没有匹配成员')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(0)
  })
})
