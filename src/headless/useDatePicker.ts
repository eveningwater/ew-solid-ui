import { createMemo, createSignal, type Accessor } from 'solid-js'
import {
  buildCalendar,
  buildYearOptions,
  formatDate,
  isSameDay,
  parseDate,
  shiftMonth,
  yearPageStart,
} from '../utils/date'
import { useDismiss } from './useDismiss'

export type CalendarViewMode = 'day' | 'year'

export interface UseDatePickerOptions {
  /** 当前值，格式 YYYY-MM-DD */
  value: Accessor<string>
  onSelect: (value: string) => void
  /** 最小可选日期，格式 YYYY-MM-DD */
  minDate?: Accessor<string | undefined>
  /** 最大可选日期，格式 YYYY-MM-DD */
  maxDate?: Accessor<string | undefined>
  disabled?: Accessor<boolean | undefined>
}

export interface UseDatePickerReturn {
  open: Accessor<boolean>
  viewMode: Accessor<CalendarViewMode>
  viewYear: Accessor<number>
  viewMonth: Accessor<number>
  yearStart: Accessor<number>
  weeks: Accessor<ReturnType<typeof buildCalendar>>
  yearOptions: Accessor<number[]>
  selectedDate: Accessor<Date | null>
  displayValue: Accessor<string>
  setOpen: (open: boolean) => void
  openPanel: () => void
  closePanel: () => void
  setViewMode: (mode: CalendarViewMode) => void
  pick: (date: Date) => void
  pickYear: (year: number) => void
  goToday: () => void
  clear: () => void
  prevMonth: () => void
  nextMonth: () => void
  prevYearPage: () => void
  nextYearPage: () => void
  isToday: (date: Date) => boolean
  isSelected: (date: Date) => boolean
  isDisabledDate: (date: Date) => boolean
  setRootRef: (el: HTMLElement) => void
}

/**
 * 日期面板行为：视图年月切换、日期/年份面板切换、范围限制、关闭行为。
 * 只返回状态与操作，不渲染任何 DOM。
 */
export function useDatePicker(options: UseDatePickerOptions): UseDatePickerReturn {
  const today = new Date()
  const selectedDate = () => parseDate(options.value())

  const [open, setOpenSignal] = createSignal(false)
  const [viewYear, setViewYear] = createSignal(selectedDate()?.getFullYear() ?? today.getFullYear())
  const [viewMonth, setViewMonth] = createSignal(selectedDate()?.getMonth() ?? today.getMonth())
  const [viewMode, setViewMode] = createSignal<CalendarViewMode>('day')

  const weeks = createMemo(() => buildCalendar(viewYear(), viewMonth()))
  const yearStart = createMemo(() => yearPageStart(viewYear()))
  const yearOptions = createMemo(() => buildYearOptions(viewYear()))

  const isDisabledDate = (date: Date): boolean => {
    const min = options.minDate?.()
    const max = options.maxDate?.()
    if (min) {
      const minDate = parseDate(min)
      if (minDate && date.getTime() < minDate.getTime()) return true
    }
    if (max) {
      const maxDate = parseDate(max)
      if (maxDate && date.getTime() > maxDate.getTime()) return true
    }
    return false
  }

  const openPanel = () => {
    if (options.disabled?.()) return
    const current = selectedDate()
    setViewYear(current?.getFullYear() ?? today.getFullYear())
    setViewMonth(current?.getMonth() ?? today.getMonth())
    setViewMode('day')
    setOpenSignal(true)
  }

  const closePanel = () => setOpenSignal(false)

  const setOpen = (next: boolean) => {
    if (next) openPanel()
    else closePanel()
  }

  const pick = (date: Date) => {
    if (isDisabledDate(date)) return
    options.onSelect(formatDate(date))
    closePanel()
  }

  const pickYear = (year: number) => {
    setViewYear(year)
    setViewMode('day')
  }

  const goToday = () => {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    setViewMode('day')
    options.onSelect(formatDate(now))
    closePanel()
  }

  const clear = () => {
    options.onSelect('')
    closePanel()
  }

  const prevMonth = () => {
    const next = shiftMonth(viewYear(), viewMonth(), -1)
    setViewYear(next.year)
    setViewMonth(next.month)
  }

  const nextMonth = () => {
    const next = shiftMonth(viewYear(), viewMonth(), 1)
    setViewYear(next.year)
    setViewMonth(next.month)
  }

  const prevYearPage = () => setViewYear(yearStart() - 12)
  const nextYearPage = () => setViewYear(yearStart() + 12)

  const isToday = (date: Date) => isSameDay(date, today)
  const isSelected = (date: Date) => isSameDay(date, selectedDate())

  const displayValue = () => options.value()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: closePanel,
    ignoreSelector: '[data-ew-popover]',
  })

  return {
    open,
    viewMode,
    viewYear,
    viewMonth,
    yearStart,
    weeks,
    yearOptions,
    selectedDate,
    displayValue,
    setOpen,
    openPanel,
    closePanel,
    setViewMode,
    pick,
    pickYear,
    goToday,
    clear,
    prevMonth,
    nextMonth,
    prevYearPage,
    nextYearPage,
    isToday,
    isSelected,
    isDisabledDate,
    setRootRef,
  }
}
