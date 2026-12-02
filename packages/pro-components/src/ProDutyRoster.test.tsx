import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { ProDutyRoster, type ProDutyRosterRow } from './ProDutyRoster'

const stamp = (date: string, time: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute, second] = time.split(':').map(Number)
  return Math.floor(
    new Date(year!, month! - 1, day!, hour!, minute!, second!).getTime() / 1000,
  )
}

const rows: ProDutyRosterRow[] = [
  {
    username: 'alice@ew.dev',
    name: 'Alice',
    email: 'alice@ew.dev',
    shiftList: [
      {
        name: '早班',
        date: '2026-12-01',
        time: { start: stamp('2026-12-01', '08:00:00'), end: stamp('2026-12-01', '18:00:00') },
      },
    ],
  },
  { username: 'bob@ew.dev', name: 'Bob', email: 'bob@ew.dev', shiftList: [] },
]

describe('ProDutyRoster', () => {
  it('renders the day header, users and shifts', () => {
    const { getByText, getAllByText } = render(() => (
      <ProDutyRoster defaultValue="2026-12-01" days={2} dataSource={rows} />
    ))
    expect(getByText('12-01')).toBeTruthy()
    expect(getByText('12-02')).toBeTruthy()
    expect(getByText('Alice')).toBeTruthy()
    expect(getByText('Bob')).toBeTruthy()
    expect(getAllByText('早班').length).toBeGreaterThan(0)
    expect(getByText('发布(0)')).toBeTruthy()
  })

  it('marks a deleted shift and publishes the aggregated payload', async () => {
    const onDataChange = vi.fn()
    const onPublish = vi.fn()
    const { container, getByText, queryByText } = render(() => (
      <ProDutyRoster
        defaultValue="2026-12-01"
        days={2}
        dataSource={rows}
        onDataChange={onDataChange}
        onPublish={onPublish}
      />
    ))

    fireEvent.click(container.querySelector('.ew-duty-roster__delete')!)
    expect(onDataChange).toHaveBeenCalled()
    expect(queryByText('早班')).toBeNull()
    expect(getByText('发布(1)')).toBeTruthy()

    fireEvent.click(getByText('发布(1)'))
    await waitFor(() => expect(onPublish).toHaveBeenCalledTimes(1))
    const schedules = onPublish.mock.calls[0]![0]
    expect(schedules).toHaveLength(2)
    expect(schedules[0].date).toBe('2026-12-01')
    expect(schedules[0].shiftList).toEqual([])
  })

  it('opens the add-shift editor from an empty cell and closes it', () => {
    const { container, getByText, queryByText } = render(() => (
      <ProDutyRoster defaultValue="2026-12-01" days={2} dataSource={rows} searchable={false} />
    ))
    // Alice 的第一格已有班次，剩余 3 个空格 / Alice already has a shift, so three cells are empty
    const addButtons = container.querySelectorAll('.ew-duty-roster__add')
    expect(addButtons.length).toBe(3)
    fireEvent.click(addButtons[1]!)
    expect(getByText('新增班次信息')).toBeTruthy()
    expect(getByText('值班人')).toBeTruthy()
    fireEvent.click(getByText('取消'))
    expect(queryByText('新增班次信息')).toBeNull()
  })

  it('filters rows by the search keyword', () => {
    const { container, getByText, queryByText } = render(() => (
      <ProDutyRoster defaultValue="2026-12-01" days={2} dataSource={rows} />
    ))
    const input = container.querySelector('.ew-duty-roster__search input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'bob' } })
    expect(getByText('Bob')).toBeTruthy()
    expect(queryByText('Alice')).toBeNull()
  })
})