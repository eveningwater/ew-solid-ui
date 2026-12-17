import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { DatePicker, TimePicker } from './DatePicker'
import { formatDate } from '../../utils/date'

const today = () => formatDate(new Date())

describe('DatePicker', () => {
  it('无值时展示占位文案', () => {
    const { getByRole, getByText } = render(() => (
      <DatePicker value="" placeholder="请选择日期" onSelect={() => {}} />
    ))
    expect(getByText('请选择日期')).toBeTruthy()
    expect(getByRole('button', { name: /请选择日期/ }).getAttribute('aria-expanded')).toBe('false')
  })

  it('点击触发器展开面板，再次点击收起', () => {
    const { getByRole, getByText, queryByText } = render(() => (
      <DatePicker value="2026-11-15" onSelect={() => {}} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    expect(getByText('2026年')).toBeTruthy()
    expect(getByRole('button', { name: /2026-11-15/ }).getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    expect(queryByText('2026年')).toBeNull()
  })

  it('选择日期后回调 YYYY-MM-DD', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => <DatePicker value="2026-11-15" onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    fireEvent.click(getByRole('button', { name: '20' }))
    expect(onSelect).toHaveBeenCalledWith('2026-11-20')
  })

  it('onChange 作为 onSelect 的别名同步触发', () => {
    const onSelect = vi.fn()
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <DatePicker value="2026-11-15" onSelect={onSelect} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    fireEvent.click(getByRole('button', { name: '20' }))

    expect(onSelect).toHaveBeenCalledWith('2026-11-20')
    expect(onChange).toHaveBeenCalledWith('2026-11-20')
  })

  it('点击“今天”回调当天日期', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <DatePicker value="" placeholder="请选择日期" onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择日期/ }))
    fireEvent.click(getByRole('button', { name: '今天' }))
    expect(onSelect).toHaveBeenCalledWith(today())
  })

  it('minDate 之前的日期被禁用', () => {
    const { getByRole, container } = render(() => (
      <DatePicker value="2026-11-15" minDate="2026-11-10" onSelect={() => {}} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    const cells = [...container.querySelectorAll('.ew-date-picker__cell')] as HTMLButtonElement[]
    expect(cells.length).toBe(42)
    expect(cells.filter(cell => cell.disabled).length).toBeGreaterThan(0)
    expect((getByRole('button', { name: '20' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('id 透传到触发器按钮', () => {
    const { getByRole } = render(() => (
      <DatePicker id="publish-date" value="2026-11-15" onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /2026-11-15/ }) as HTMLButtonElement).id).toBe('publish-date')
  })

  it('TimePicker 的 id 透传到触发器按钮', () => {
    const { getByRole } = render(() => (
      <TimePicker id="publish-time" value="08:30" onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /08:30/ }) as HTMLButtonElement).id).toBe('publish-time')
  })
})
