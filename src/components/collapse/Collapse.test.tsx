import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Collapse, type CollapseItem } from './Collapse'

const items: CollapseItem[] = [
  { key: 'a', label: '面板 A', children: <p>内容 A</p> },
  { key: 'b', label: '面板 B', children: <p>内容 B</p> },
  { key: 'c', label: '禁用面板', disabled: true, children: <p>内容 C</p> },
]

describe('Collapse', () => {
  it('按 defaultActiveKeys 渲染展开状态', () => {
    const { getByRole, getByText } = render(() => (
      <Collapse items={items} defaultActiveKeys={['a']} />
    ))

    expect(getByRole('button', { name: '面板 A' }).getAttribute('aria-expanded')).toBe('true')
    expect(getByRole('button', { name: '面板 B' }).getAttribute('aria-expanded')).toBe('false')
    expect(getByText('内容 A')).toBeTruthy()
  })

  it('点击标题展开并收起面板，同时回调 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Collapse items={items} defaultActiveKeys={['a']} onChange={onChange} />
    ))

    const header = getByRole('button', { name: '面板 A' })
    fireEvent.click(header)
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(header.getAttribute('aria-expanded')).toBe('false')
    // 面板保留在 DOM 中以播放收起动画，收起后对辅助技术隐藏
    // The panel stays mounted for the collapse animation but is hidden from assistive tech
    const panel = document.getElementById(header.getAttribute('aria-controls')!)
    expect(panel?.getAttribute('aria-hidden')).toBe('true')

    fireEvent.click(getByRole('button', { name: '面板 B' }))
    expect(onChange).toHaveBeenLastCalledWith(['b'])
    expect(getByRole('button', { name: '面板 B' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('手风琴模式下同时只展开一个面板', () => {
    const { getByRole } = render(() => (
      <Collapse accordion items={items} defaultActiveKeys={['a']} />
    ))

    fireEvent.click(getByRole('button', { name: '面板 B' }))
    expect(getByRole('button', { name: '面板 A' }).getAttribute('aria-expanded')).toBe('false')
    expect(getByRole('button', { name: '面板 B' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('禁用面板不可点击展开', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Collapse items={items} onChange={onChange} />
    ))

    const header = getByRole('button', { name: '禁用面板' }) as HTMLButtonElement
    expect(header.disabled).toBe(true)
    fireEvent.click(header)
    expect(onChange).not.toHaveBeenCalled()
    const panel = document.getElementById(header.getAttribute('aria-controls')!)
    expect(panel?.getAttribute('aria-hidden')).toBe('true')
  })
})
