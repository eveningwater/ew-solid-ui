import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Calendar } from './Calendar'

const cellTexts = (container: HTMLElement) =>
  [...container.querySelectorAll('.ew-calendar__cell')].map(cell => cell.textContent)

describe('Calendar', () => {
  it('标题展示当前年月，并渲染星期表头', () => {
    const { getByText } = render(() => <Calendar value="2026-11-15" />)
    expect(getByText('2026年11月')).toBeTruthy()
    expect(getByText('日')).toBeTruthy()
    expect(getByText('六')).toBeTruthy()
  })

  it('点击下月后网格切到次月，选中结果落在次月', () => {
    const onSelect = vi.fn()
    const { getByRole, container } = render(() => (
      <Calendar value="2026-11-15" onSelect={onSelect} />
    ))
    expect(container.querySelectorAll('.ew-calendar__cell')).toHaveLength(42)
    const before = cellTexts(container)

    fireEvent.click(getByRole('button', { name: '下月' }))
    expect(cellTexts(container)).not.toEqual(before)

    fireEvent.click(getByRole('button', { name: '20' }))
    expect(onSelect).toHaveBeenCalledWith('2026-12-20')
  })

  it('点击日期回调 YYYY-MM-DD', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => <Calendar value="2026-11-15" onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: '20' }))
    expect(onSelect).toHaveBeenCalledWith('2026-11-20')
  })

  it('mode=year 时先展示月份网格，选择月份回到日期网格', () => {
    const { getByText, getByRole, queryByRole, container } = render(() => (
      <Calendar value="2026-11-15" mode="year" />
    ))
    expect(getByText('2026年')).toBeTruthy()
    expect(getByRole('button', { name: '3月' })).toBeTruthy()
    expect(container.querySelectorAll('.ew-calendar__cell')).toHaveLength(0)

    fireEvent.click(getByRole('button', { name: '3月' }))
    expect(queryByRole('button', { name: '3月' })).toBeNull()
    expect(container.querySelectorAll('.ew-calendar__cell')).toHaveLength(42)
  })

  it('cellRender 为日期单元格补充内容', () => {
    const { getByText } = render(() => (
      <Calendar
        value="2026-11-15"
        cellRender={date => (date.getDate() === 15 ? <b>今天</b> : null)}
      />
    ))
    expect(getByText('今天')).toBeTruthy()
  })
})
