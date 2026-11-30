import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { TreeSelect } from './TreeSelect'

const DATA = [
  {
    key: 'docs',
    title: '产品文档',
    children: [
      { key: 'child-1', title: '快速开始' },
      { key: 'child-2', title: '组件规范' },
    ],
  },
  { key: 'other', title: '设计资源' },
]

describe('TreeSelect', () => {
  it('无值时展示占位文案，点击触发器展开树', () => {
    const { getByRole, getByText, queryByText } = render(() => (
      <TreeSelect data={DATA} placeholder="请选择目录" />
    ))
    expect(getByText('请选择目录')).toBeTruthy()
    const trigger = getByRole('button', { name: /请选择目录/ })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(queryByText('产品文档')).toBeTruthy()
  })

  it('单选叶子节点后回调 key 并收起面板', () => {
    const onChange = vi.fn()
    const { getByRole, getByText, queryByText } = render(() => (
      <TreeSelect data={DATA} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择/ }))
    fireEvent.click(getByRole('button', { name: 'expand' }))
    fireEvent.click(getByText('快速开始'))
    expect(onChange).toHaveBeenCalledWith(['child-1'])
    expect(getByRole('button', { name: /快速开始/ }).getAttribute('aria-expanded')).toBe('false')
    expect(queryByText('设计资源')).toBeNull()
  })

  it('checkable 模式显示已选数量并支持多选', () => {
    const onChange = vi.fn()
    const { getByRole, getByText } = render(() => (
      <TreeSelect
        data={DATA}
        checkable
        value={['child-1', 'child-2']}
        onChange={onChange}
      />
    ))
    expect(getByText('已选 2')).toBeTruthy()
    fireEvent.click(getByRole('button', { name: /已选 2/ }))
    fireEvent.click(getByRole('checkbox', { name: '设计资源' }))
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual(expect.arrayContaining(['other']))
  })

  it('clearable 时点击清空回调空数组', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <TreeSelect data={DATA} clearable value={['child-1']} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: '清空' }))
    expect(onChange).toHaveBeenCalledWith([])
  })
})
