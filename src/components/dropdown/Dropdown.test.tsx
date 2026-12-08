import { describe, expect, it, vi } from 'vitest'
import { createSignal } from 'solid-js'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { Dropdown, type DropdownItem } from './Dropdown'
import { Button } from '../button'

const items: DropdownItem[] = [
  { key: 'edit', label: '编辑' },
  { key: 'publish', label: '发布', disabled: true },
  { key: 'divider', label: '', divider: true },
  { key: 'delete', label: '删除', danger: true },
]

describe('Dropdown', () => {
  it('初始不渲染菜单，只渲染触发元素', () => {
    render(() => (
      <Dropdown items={items}>
        <Button>更多操作</Button>
      </Dropdown>
    ))

    expect(screen.getByRole('button', { name: '更多操作' })).toBeTruthy()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('点击触发器展开菜单并渲染菜单项与分割线', async () => {
    render(() => (
      <Dropdown items={items}>
        <Button>更多操作</Button>
      </Dropdown>
    ))

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))

    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
    expect(screen.getAllByRole('menuitem')).toHaveLength(3)
    expect(screen.getAllByRole('separator')).toHaveLength(1)
  })

  it('点击菜单项触发 onSelect', async () => {
    const onSelect = vi.fn()
    render(() => (
      <Dropdown items={items} onSelect={onSelect}>
        <Button>更多操作</Button>
      </Dropdown>
    ))

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    await waitFor(() => expect(screen.getByText('编辑')).toBeTruthy())

    fireEvent.click(screen.getByText('编辑'))
    expect(onSelect).toHaveBeenCalledWith('edit')
  })

  it('disabled 的菜单项不可用', async () => {
    render(() => (
      <Dropdown items={items}>
        <Button>更多操作</Button>
      </Dropdown>
    ))

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    await waitFor(() => expect(screen.queryByRole('menu')).toBeTruthy())

    expect(screen.getByRole('menuitem', { name: '发布' })).toHaveProperty('disabled', true)
  })

  it('open 受控时只抛出 onOpenChange，不自行展开', async () => {
    const onOpenChange = vi.fn()
    const [open, setOpen] = createSignal(false)

    render(() => (
      <Dropdown items={items} open={open()} onOpenChange={onOpenChange}>
        <Button>更多操作</Button>
      </Dropdown>
    ))

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByRole('menu')).toBeNull()

    setOpen(true)
    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
  })

  it('virtualRef 使用虚拟锚点展开并隐藏宿主', async () => {
    const rect = {
      x: 12,
      y: 24,
      width: 0,
      height: 0,
      top: 24,
      left: 12,
      right: 12,
      bottom: 24,
    } as DOMRect

    render(() => (
      <Dropdown
        items={items}
        virtualRef={{ getBoundingClientRect: () => rect }}
        open
        placement="bottom-start"
      />
    ))

    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy())
    expect(document.querySelector('.ew-dropdown-trigger--virtual')).toBeTruthy()
  })
})
