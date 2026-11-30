import { describe, expect, it } from 'vitest'
import {
  buildCalendar,
  buildYearOptions,
  formatDate,
  formatDateTime,
  formatTime,
  isSameDay,
  isSameMonth,
  parseDate,
  parseDateTime,
  parseTime,
  shiftMonth,
  yearPageStart,
} from './date'

describe('parseDate / formatDate', () => {
  it('解析合法日期', () => {
    const date = parseDate('2024-02-29')!
    expect(date.getFullYear()).toBe(2024)
    expect(date.getMonth()).toBe(1)
    expect(date.getDate()).toBe(29)
  })

  it('拒绝格式错误与溢出日期', () => {
    expect(parseDate('')).toBeNull()
    expect(parseDate('2024/02/29')).toBeNull()
    expect(parseDate('2024-02-31')).toBeNull()
    expect(parseDate('2024-13-01')).toBeNull()
  })

  it('格式化补零', () => {
    expect(formatDate(new Date(2024, 0, 5))).toBe('2024-01-05')
    expect(formatDate(null)).toBe('')
  })
})

describe('parseDateTime / formatDateTime', () => {
  it('支持 T 与空格两种分隔符', () => {
    expect(formatDateTime(parseDateTime('2024-05-06T07:08'))).toBe('2024-05-06T07:08')
    expect(formatDateTime(parseDateTime('2024-05-06 07:08'))).toBe('2024-05-06T07:08')
  })

  it('没有时间部分时回退到仅日期', () => {
    const date = parseDateTime('2024-05-06')!
    expect(date.getHours()).toBe(0)
  })
})

describe('parseTime / formatTime', () => {
  it('解析与格式化', () => {
    expect(parseTime('08:05')).toEqual({ hour: 8, minute: 5 })
    expect(formatTime(8, 5)).toBe('08:05')
  })

  it('越界返回 null', () => {
    expect(parseTime('24:00')).toBeNull()
    expect(parseTime('12:60')).toBeNull()
    expect(parseTime('1200')).toBeNull()
  })
})

describe('isSameDay / isSameMonth', () => {
  it('同年同月同日为真', () => {
    expect(isSameDay(new Date(2024, 3, 1, 10), new Date(2024, 3, 1, 23))).toBe(true)
    expect(isSameDay(new Date(2024, 3, 1), new Date(2024, 3, 2))).toBe(false)
    expect(isSameDay(null, new Date())).toBe(false)
  })

  it('月份比较', () => {
    expect(isSameMonth(new Date(2024, 3, 1), new Date(2024, 3, 28))).toBe(true)
    expect(isSameMonth(new Date(2024, 3, 1), new Date(2025, 3, 1))).toBe(false)
  })
})

describe('buildCalendar', () => {
  it('固定 6 行 7 列', () => {
    const weeks = buildCalendar(2024, 1)
    expect(weeks).toHaveLength(6)
    weeks.forEach(week => expect(week).toHaveLength(7))
  })

  it('当月第一天出现在正确位置', () => {
    const weeks = buildCalendar(2024, 1)
    const all = weeks.flat()
    const firstOfMonth = all.find(cell => cell.inCurrentMonth)!
    // 2024-02-01 是周四，索引 4
    expect(all.indexOf(firstOfMonth)).toBe(4)
    expect(firstOfMonth.date.getDate()).toBe(1)
  })

  it('包含上下月补齐', () => {
    const weeks = buildCalendar(2024, 0)
    const all = weeks.flat()
    expect(all[0].inCurrentMonth).toBe(false)
    expect(all[all.length - 1].inCurrentMonth).toBe(false)
  })
})

describe('shiftMonth / 年份面板', () => {
  it('跨年偏移', () => {
    expect(shiftMonth(2024, 0, -1)).toEqual({ year: 2023, month: 11 })
    expect(shiftMonth(2024, 11, 1)).toEqual({ year: 2025, month: 0 })
    expect(shiftMonth(2024, 5, 7)).toEqual({ year: 2025, month: 0 })
  })

  it('年份面板每页 12 年', () => {
    expect(yearPageStart(2024)).toBe(2016)
    expect(buildYearOptions(2024)).toEqual([
      2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027,
    ])
  })
})
