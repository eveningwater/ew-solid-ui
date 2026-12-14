import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Rate } from './Rate'

describe('Rate', () => {
  it('按 count 渲染星星按钮', () => {
    const { getAllByRole } = render(() => <Rate count={7} value={0} />)
    expect(getAllByRole('button')).toHaveLength(7)
  })

  it('点击第 n 颗星回调 n', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={0} onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '3' }))
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('再次点击当前分值可清零', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={3} onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '3' }))
    expect(onChange).toHaveBeenCalledWith(0)
  })

  it('disabled 时点击无效', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={2} disabled onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '4' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('size 写入 --ew-rate-size，数字按 px 处理', () => {
    const { container, unmount } = render(() => <Rate value={2} size={15} />)
    const root = container.firstElementChild as HTMLElement
    expect(root.style.getPropertyValue('--ew-rate-size')).toBe('15px')
    unmount()

    const named = render(() => <Rate value={2} size="1.5rem" />)
    expect((named.container.firstElementChild as HTMLElement).style.getPropertyValue('--ew-rate-size')).toBe('1.5rem')
  })
})
