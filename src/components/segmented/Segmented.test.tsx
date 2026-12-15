import { describe, expect, it, vi } from 'vitest'
import { createSignal } from 'solid-js'
import { fireEvent, render } from '@solidjs/testing-library'
import { Segmented, type SegmentedOption } from './Segmented'

const options: SegmentedOption[] = [
  { label: '列表', value: 'list' },
  { label: '卡片', value: 'card' },
  { label: '看板', value: 'board', disabled: true },
]

describe('Segmented', () => {
  it('渲染为 radiogroup，默认选中首项', () => {
    const { getByRole, getAllByRole } = render(() => <Segmented options={options} />)

    expect(getByRole('radiogroup')).toBeTruthy()
    expect(getAllByRole('radio')).toHaveLength(3)
    expect(getByRole('radio', { name: '列表' }).getAttribute('aria-checked')).toBe('true')
    expect(getByRole('radio', { name: '卡片' }).getAttribute('aria-checked')).toBe('false')
  })

  it('点击选项切换选中态并回调 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Segmented options={options} defaultValue="list" onChange={onChange} />
    ))

    fireEvent.click(getByRole('radio', { name: '卡片' }))
    expect(onChange).toHaveBeenCalledWith('card')
    expect(getByRole('radio', { name: '卡片' }).getAttribute('aria-checked')).toBe('true')
    expect(getByRole('radio', { name: '列表' }).getAttribute('aria-checked')).toBe('false')
  })

  it('禁用选项与整体禁用都不会触发 onChange', () => {
    const onChange = vi.fn()
    const [disabled, setDisabled] = createSignal(false)
    const { getByRole } = render(() => (
      <Segmented options={options} disabled={disabled()} onChange={onChange} />
    ))

    expect((getByRole('radio', { name: '看板' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(getByRole('radio', { name: '看板' }))
    expect(onChange).not.toHaveBeenCalled()

    setDisabled(true)
    fireEvent.click(getByRole('radio', { name: '卡片' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('键盘方向键切换相邻选项', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Segmented options={options} defaultValue="list" onChange={onChange} />
    ))

    fireEvent.keyDown(getByRole('radio', { name: '列表' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('card')
    expect(getByRole('radio', { name: '卡片' }).getAttribute('aria-checked')).toBe('true')
  })

  it('minItemWidth 固定选项宽度并写入 CSS 变量', () => {
    const { container } = render(() => <Segmented options={options} minItemWidth={72} />)
    const root = container.querySelector('.ew-segmented') as HTMLElement

    expect(root.className).toContain('ew-segmented--sized')
    expect(root.style.getPropertyValue('--ew-segmented-min-item')).toBe('72px')
  })

  it('泛型收窄取值类型，onChange 参数无需断言', () => {
    type Sort = 'latest' | 'hot'
    const onChange = vi.fn((value: Sort) => value)
    const { getByRole } = render(() => (
      <Segmented<Sort>
        options={[
          { label: '最新', value: 'latest' },
          { label: '热门', value: 'hot' },
        ]}
        defaultValue="latest"
        onChange={onChange}
      />
    ))

    fireEvent.click(getByRole('radio', { name: '热门' }))
    expect(onChange).toHaveBeenCalledWith('hot')
  })
})
