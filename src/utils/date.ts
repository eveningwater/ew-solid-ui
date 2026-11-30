/** 日期计算纯函数：不依赖 DOM 与 Solid，可在 Node 环境独立单测 */

export const pad = (n: number, len = 2): string => String(n).padStart(len, '0')

/** 解析 YYYY-MM-DD → Date（本地时区 00:00:00）；失败返回 null */
export function parseDate(value: string): Date | null {
  if (!value) return null
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!matched) return null
  const year = Number(matched[1])
  const month = Number(matched[2])
  const day = Number(matched[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const date = new Date(year, month - 1, day)
  // 排除 2024-02-31 之类的溢出日期
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

/** 格式化为 YYYY-MM-DD */
export function formatDate(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 解析 YYYY-MM-DD HH:mm / YYYY-MM-DDTHH:mm → Date；失败时回退到仅日期解析 */
export function parseDateTime(value: string): Date | null {
  if (!value) return null
  const matched = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(value)
  if (!matched) return parseDate(value)
  const date = new Date(
    Number(matched[1]),
    Number(matched[2]) - 1,
    Number(matched[3]),
    Number(matched[4]),
    Number(matched[5]),
  )
  return Number.isNaN(date.getTime()) ? null : date
}

/** 格式化为 YYYY-MM-DDTHH:mm */
export function formatDateTime(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return ''
  return `${formatDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** 解析 HH:mm → { hour, minute }；失败返回 null */
export function parseTime(value: string): { hour: number; minute: number } | null {
  const matched = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!matched) return null
  const hour = Number(matched[1])
  const minute = Number(matched[2])
  if (hour > 23 || minute > 59) return null
  return { hour, minute }
}

/** 格式化为 HH:mm */
export function formatTime(hour: number, minute: number): string {
  return `${pad(hour)}:${pad(minute)}`
}

/** 是否同一天（本地时区） */
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/** 是否同一个月 */
export function isSameMonth(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export interface CalendarCell {
  date: Date
  /** 是否属于当前展示月份 */
  inCurrentMonth: boolean
}

/**
 * 生成某年某月的日历网格（6 行 × 7 列，周日开头）。
 * 补齐上月尾巴与下月开头，保证每周固定 7 天、整体固定 42 格。
 */
export function buildCalendar(year: number, month: number): CalendarCell[][] {
  const first = new Date(year, month, 1)
  const firstDayOfWeek = first.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: CalendarCell[] = []

  const prevMonthDays = new Date(year, month, 0).getDate()
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, prevMonthDays - i), inCurrentMonth: false })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month, day), inCurrentMonth: true })
  }
  const remaining = 42 - cells.length
  for (let day = 1; day <= remaining; day++) {
    cells.push({ date: new Date(year, month + 1, day), inCurrentMonth: false })
  }

  const weeks: CalendarCell[][] = []
  for (let i = 0; i < 42; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** 月份偏移：返回新的 { year, month }，month 范围 0-11 */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 }
}

/** 年份面板的起始年（每页 12 年） */
export function yearPageStart(year: number, pageSize = 12): number {
  return Math.floor(year / pageSize) * pageSize
}

/** 生成年份面板的年份列表 */
export function buildYearOptions(year: number, pageSize = 12): number[] {
  const start = yearPageStart(year, pageSize)
  return Array.from({ length: pageSize }, (_, index) => start + index)
}

export const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'] as const
