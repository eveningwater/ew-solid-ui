import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Tree } from './Tree'

const DATA = [
  {
    key: 'root',
    title: '产品文档',
    children: [
      { key: 'child-1', title: '快速开始' },
      { key: 'child-2', title: '组件规范', children: [{ key: 'leaf-1', title: '按钮' }] },
      { key: 'child-3', title: '归档章节', disabled: true },
    ],
  },
  { key: 'other', title: '设计资源' },
]

describe('Tree', () => {
  it('默认折叠子级，点击展开按钮后展示子节点', () => {
    const { getAllByRole, getByRole, getByText, queryByText } = render(() => <Tree data={DATA} />)
    expect(getByText('产品文档')).toBeTruthy()
    expect(getByText('设计资源')).toBeTruthy()
    expect(queryByText('快速开始')).toBeNull()
    expect(getAllByRole('treeitem')).toHaveLength(2)

    fireEvent.click(getByRole('button', { name: 'expand' }))
    expect(getByText('快速开始')).toBeTruthy()
    expect(getAllByRole('treeitem')).toHaveLength(5)
    expect(getByRole('button', { name: 'collapse' })).toBeTruthy()
  })

  it('defaultExpandedKeys 首次渲染即展开对应节点', () => {
    const { getByText, getAllByRole } = render(() => (
      <Tree data={DATA} defaultExpandedKeys={['root']} />
    ))
    expect(getByText('快速开始')).toBeTruthy()
    expect(getAllByRole('treeitem')).toHaveLength(5)
  })

  it('点击节点回调选中 key，再次点击取消选中', () => {
    const onSelect = vi.fn()
    const [selected, setSelected] = createSignal<string[]>([])
    const { getByText, getByRole } = render(() => (
      <Tree
        data={DATA}
        selectedKeys={selected()}
        onSelect={keys => {
          setSelected(keys)
          onSelect(keys)
        }}
      />
    ))
    fireEvent.click(getByRole('button', { name: 'expand' }))
    fireEvent.click(getByText('快速开始'))
    expect(onSelect).toHaveBeenLastCalledWith(['child-1'])
    expect(getByText('快速开始').closest('[role="treeitem"]')?.getAttribute('aria-selected')).toBe(
      'true',
    )

    fireEvent.click(getByText('快速开始'))
    expect(onSelect).toHaveBeenLastCalledWith([])
  })

  it('禁用节点点击不触发选中', () => {
    const onSelect = vi.fn()
    const { getByText, getByRole } = render(() => <Tree data={DATA} onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: 'expand' }))
    fireEvent.click(getByText('归档章节'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('checkable 时勾选父节点联动子节点', () => {
    const onCheck = vi.fn()
    const { getByRole } = render(() => <Tree data={DATA} checkable onCheck={onCheck} />)
    fireEvent.click(getByRole('checkbox', { name: '产品文档' }))
    const keys = onCheck.mock.calls.at(-1)?.[0] as string[]
    expect(keys).toEqual(expect.arrayContaining(['root', 'child-1', 'child-2']))
  })
})
