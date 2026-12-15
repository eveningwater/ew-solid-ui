import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { LocaleProvider, zhCN } from '../../locale'
import { Rate } from './Rate'

describe('Rate', () => {
  it('按 count 渲染星星按钮', () => {
    const { getAllByRole } = render(() => <Rate count={7} value={0} />)
    expect(getAllByRole('button')).toHaveLength(7)
  })

  it('点击第 n 颗星回调 n', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={0} onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '3 星' }))
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('再次点击当前分值可清零', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={3} onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '3 星' }))
    expect(onChange).toHaveBeenCalledWith(0)
  })

  it('disabled 时点击无效', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Rate value={2} disabled onChange={onChange} />)
    fireEvent.click(getByRole('button', { name: '4 星' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('评分组有可访问名称，星星名称带单位', () => {
    const { getByRole } = render(() => <Rate value={3} count={5} />)
    const group = getByRole('group')

    expect(group.getAttribute('aria-label')).toBe('评分')
    expect(getByRole('button', { name: '1 星' })).toBeTruthy()

    const custom = render(() => <Rate value={3} ariaLabel="商品评分" />)
    expect(custom.getByRole('group').getAttribute('aria-label')).toBe('商品评分')
  })

  it('旧语言包缺少 rate 分组时不报错，退回纯数字名称', () => {
    const legacy = { ...zhCN, rate: undefined } as unknown as typeof zhCN
    const { getByRole } = render(() => (
      <LocaleProvider locale={legacy}>
        <Rate value={2} />
      </LocaleProvider>
    ))

    expect(getByRole('group').getAttribute('aria-label')).toBeNull()
    expect(getByRole('button', { name: '3' })).toBeTruthy()
  })

  it('小数分值通过读屏文本暴露', () => {
    const { container, getByRole } = render(() => <Rate value={4.2} count={5} allowHalf />)

    expect(getByRole('group').textContent).toContain('4.2 / 5')
    expect(container.querySelector('.ew-rate__value')?.textContent).toBe('4.2 / 5')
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
