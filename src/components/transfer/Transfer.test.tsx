import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Transfer } from './Transfer'

const DATA = [
  { key: 'apple', title: '苹果' },
  { key: 'banana', title: '香蕉' },
  { key: 'cherry', title: '樱桃' },
]

describe('Transfer', () => {
  it('按 targetKeys 拆分左右列表并展示标题', () => {
    const { getByText, getAllByRole } = render(() => (
      <Transfer data={DATA} targetKeys={['cherry']} titles={['待选', '已选']} />
    ))
    expect(getByText('待选')).toBeTruthy()
    expect(getByText('已选')).toBeTruthy()
    expect(getByText('苹果')).toBeTruthy()
    // 左侧 2 项 + 右侧 1 项 = 3 个条目复选框，再加两侧全选框
    expect(getAllByRole('checkbox')).toHaveLength(5)
  })

  it('勾选左侧条目后点击右移回调新目标集合', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Transfer data={DATA} targetKeys={['cherry']} onChange={onChange} />
    ))
    fireEvent.click(getByRole('checkbox', { name: '苹果' }))
    fireEvent.click(getByRole('button', { name: 'move right' }))
    expect(onChange).toHaveBeenCalledWith(['cherry', 'apple'], 'right', ['apple'])
  })

  it('未勾选任何条目时移动按钮不可用', () => {
    const { getByRole } = render(() => <Transfer data={DATA} targetKeys={['cherry']} />)
    expect((getByRole('button', { name: 'move right' }) as HTMLButtonElement).disabled).toBe(true)
    expect((getByRole('button', { name: 'move left' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('searchable 时按关键字过滤左侧列表', () => {
    const { getAllByRole, queryByText } = render(() => (
      <Transfer data={DATA} targetKeys={['cherry']} searchable />
    ))
    expect(queryByText('香蕉')).toBeTruthy()
    fireEvent.input(getAllByRole('textbox')[0], { target: { value: '苹' } })
    expect(queryByText('香蕉')).toBeNull()
    expect(queryByText('苹果')).toBeTruthy()
  })
})
