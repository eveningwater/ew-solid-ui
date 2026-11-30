import { For, Show, createMemo, createSignal, splitProps } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useDismiss } from '../../headless/useDismiss'
import { useLocale } from '../../locale'
import {
  buildCalendar,
  buildYearOptions,
  formatDate,
  formatTime,
  isSameDay,
  parseDate,
  parseDateTime,
  parseTime,
  shiftMonth,
  yearPageStart,
} from '../../utils/date'
import { cn } from '../../utils/cn'

/** 范围值：[开始, 结束]，未选择时为空字符串 */
export type DateRangeValue = [string, string]
export type TimeRangeValue = [string, string]
export type DateTimeRangeValue = [string, string]

type RangeTuple = [string, string]

const emptyRange = (): RangeTuple => ['', '']

const rangePlaceholder = (start: string, end: string) => `${start} ~ ${end}`

/* ------------------------------------------------------------------ *
 * 日期范围
 * ------------------------------------------------------------------ */

export interface DateRangePickerProps {
  /** 值格式 [YYYY-MM-DD, YYYY-MM-DD] */
  value: DateRangeValue
  onSelect: (value: DateRangeValue) => void
  disabled?: boolean
  /** [开始占位, 结束占位] */
  placeholder?: [string, string]
  /** 最小可选日期 YYYY-MM-DD */
  minDate?: string
  /** 最大可选日期 YYYY-MM-DD */
  maxDate?: string
  /** 是否可清空，默认 false */
  clearable?: boolean
  /** 面板对齐方式 */
  placement?: 'bottom-left' | 'bottom-right'
  class?: string
}

/** 日期范围：先点开始、再点结束，区间内高亮，支持悬停预览与年份跳转 */
export function DateRangePicker(props: DateRangePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'disabled',
    'placeholder',
    'minDate',
    'maxDate',
    'clearable',
    'placement',
    'class',
  ])

  const start = () => local.value?.[0] ?? ''
  const end = () => local.value?.[1] ?? ''

  const [open, setOpen] = createSignal(false)
  const [selecting, setSelecting] = createSignal(false)
  const [hover, setHover] = createSignal('')
  const [viewMode, setViewMode] = createSignal<'day' | 'year'>('day')
  const [viewYear, setViewYear] = createSignal(parseDate(start())?.getFullYear() ?? new Date().getFullYear())
  const [viewMonth, setViewMonth] = createSignal(parseDate(start())?.getMonth() ?? new Date().getMonth())

  const weeks = createMemo(() => buildCalendar(viewYear(), viewMonth()))
  const yearStart = createMemo(() => yearPageStart(viewYear()))
  const yearOptions = createMemo(() => buildYearOptions(viewYear()))

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => close(),
    ignoreSelector: '[data-ew-popover]',
  })

  const isDisabledDate = (date: Date): boolean => {
    const min = local.minDate ? parseDate(local.minDate) : null
    const max = local.maxDate ? parseDate(local.maxDate) : null
    if (min && date.getTime() < min.getTime()) return true
    if (max && date.getTime() > max.getTime()) return true
    return false
  }

  const close = () => {
    setOpen(false)
    setSelecting(false)
    setHover('')
  }

  const openPanel = () => {
    if (local.disabled) return
    const base = parseDate(start() || end())
    setViewYear(base?.getFullYear() ?? new Date().getFullYear())
    setViewMonth(base?.getMonth() ?? new Date().getMonth())
    setViewMode('day')
    setOpen(true)
  }

  const toggle = () => (open() ? close() : openPanel())

  const pick = (date: Date) => {
    if (isDisabledDate(date)) return
    const value = formatDate(date)
    // 已选完整区间，或尚未开始 -> 重新选择开始日期
    if (!selecting() || !start() || end()) {
      setSelecting(true)
      local.onSelect([value, ''])
      return
    }
    const from = start()
    local.onSelect(value < from ? [value, from] : [from, value])
    close()
  }

  const bounds = createMemo<[string, string] | null>(() => {
    const from = start()
    const to = end() || (selecting() ? hover() : '')
    if (!from || !to) return null
    return from <= to ? [from, to] : [to, from]
  })

  const isInRange = (date: Date) => {
    const range = bounds()
    if (!range) return false
    const value = formatDate(date)
    return value > range[0] && value < range[1]
  }

  const isRangeEdge = (date: Date) => {
    const range = bounds()
    if (!range) return false
    const value = formatDate(date)
    return value === range[0] || value === range[1]
  }

  const clear = () => {
    local.onSelect(emptyRange())
    close()
  }

  const display = () => {
    if (!start() && !end()) {
      return rangePlaceholder(
        local.placeholder?.[0] ?? t.datePicker.startDate,
        local.placeholder?.[1] ?? t.datePicker.endDate,
      )
    }
    return rangePlaceholder(start() || t.datePicker.startDate, end() || '…')
  }

  const prev = () => {
    if (viewMode() === 'year') {
      setViewYear(yearStart() - 12)
      return
    }
    const next = shiftMonth(viewYear(), viewMonth(), -1)
    setViewYear(next.year)
    setViewMonth(next.month)
  }

  const next = () => {
    if (viewMode() === 'year') {
      setViewYear(yearStart() + 12)
      return
    }
    const shifted = shiftMonth(viewYear(), viewMonth(), 1)
    setViewYear(shifted.year)
    setViewMonth(shifted.month)
  }

  return (
    <div ref={setRootRef} class={cn('ew-date-picker ew-date-range-picker', local.class)}>
      <div class="ew-date-picker__field">
        {/* 复合触发器包含图标、区间值与清空位，不属于基础按钮，保留原生 button */}
        <button
          type="button"
          class="ew-date-picker__trigger"
          classList={{
            'ew-date-picker__trigger--open': open(),
            'ew-date-picker__trigger--placeholder': !start() && !end(),
            'ew-date-picker__trigger--clearable': local.clearable && (!!start() || !!end()),
          }}
          disabled={local.disabled}
          aria-haspopup="dialog"
          aria-expanded={open()}
          onClick={toggle}
        >
          <svg
            class="ew-date-picker__icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
          </svg>
          <span class="ew-date-picker__value">{display()}</span>
        </button>
        <Show when={local.clearable && (!!start() || !!end())}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-date-picker__clear"
            aria-label={t.datePicker.clearLabel}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          class="ew-date-picker__panel ew-date-range-picker__panel"
          classList={{ 'ew-date-picker__panel--right': local.placement === 'bottom-right' }}
          data-ew-popover
        >
          <div class="ew-date-picker__header">
            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__nav"
              aria-label={viewMode() === 'year' ? t.datePicker.prevYearPage : t.datePicker.prevMonth}
              onClick={prev}
            >
              <Icon name="chevron-left" size="sm" />
            </Button>

            <div class="ew-date-picker__title">
              <Show
                when={viewMode() === 'day'}
                fallback={
                  <Button
                    variant="ghost"
                    size="sm"
                    class="ew-date-picker__title-btn"
                    onClick={() => setViewMode('day')}
                  >
                    <span class="ew-date-picker__back-arrow">‹</span>
                    {t.datePicker.yearRange(yearStart(), yearStart() + 11)}
                  </Button>
                }
              >
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-date-picker__title-btn"
                  title={t.datePicker.selectYearTitle}
                  onClick={() => setViewMode('year')}
                >
                  {viewYear()}
                  {t.datePicker.yearUnit}
                  <span class="ew-date-picker__title-month">
                    {String(viewMonth() + 1).padStart(2, '0')}
                    {t.datePicker.monthUnit}
                  </span>
                </Button>
              </Show>
            </div>

            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__nav"
              aria-label={viewMode() === 'year' ? t.datePicker.nextYearPage : t.datePicker.nextMonth}
              onClick={next}
            >
              <Icon name="chevron-right" size="sm" />
            </Button>
          </div>

          <Show
            when={viewMode() === 'day'}
            fallback={
              <div class="ew-date-picker__years">
                <For each={yearOptions()}>
                  {year => (
                    // 年份网格单元格数量多，保持原生 button 以维持网格语义与渲染性能
                    <button
                      type="button"
                      class="ew-date-picker__year"
                      classList={{
                        'ew-date-picker__year--selected': year === viewYear(),
                        'ew-date-picker__year--current': year === new Date().getFullYear(),
                      }}
                      onClick={() => {
                        setViewYear(year)
                        setViewMode('day')
                      }}
                    >
                      {year}
                    </button>
                  )}
                </For>
              </div>
            }
          >
            <div class="ew-date-picker__weekdays">
              <For each={t.datePicker.weekdays}>{day => <span>{day}</span>}</For>
            </div>
            <div class="ew-date-picker__grid" onMouseLeave={() => setHover('')}>
              <For each={weeks()}>
                {week => (
                  <For each={week}>
                    {cell => {
                      const disabled = () => isDisabledDate(cell.date)
                      return (
                        // 日期网格单元数量多且需要 grid 语义，保持原生 button
                        <button
                          type="button"
                          class="ew-date-picker__cell"
                          classList={{
                            'ew-date-picker__cell--outside': !cell.inCurrentMonth,
                            'ew-date-picker__cell--today': isSameDay(cell.date, new Date()),
                            'ew-date-range-picker__cell--in-range': isInRange(cell.date),
                            'ew-date-range-picker__cell--edge': isRangeEdge(cell.date),
                          }}
                          disabled={disabled()}
                          onMouseEnter={() => {
                            if (selecting() && start() && !end()) setHover(formatDate(cell.date))
                          }}
                          onClick={() => pick(cell.date)}
                        >
                          {cell.date.getDate()}
                        </button>
                      )
                    }}
                  </For>
                )}
              </For>
            </div>
          </Show>

          <div class="ew-date-picker__footer">
            <span class="ew-date-range-picker__hint">
              {selecting() && start() && !end()
                ? t.datePicker.selectEnd
                : t.datePicker.selectStart}
            </span>
            <Show when={local.clearable && (!!start() || !!end())}>
              <Button variant="ghost" size="sm" class="ew-date-picker__action" onClick={clear}>
                {t.datePicker.clear}
              </Button>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 时间范围
 * ------------------------------------------------------------------ */

export interface TimeRangePickerProps {
  /** 值格式 [HH:mm, HH:mm] */
  value: TimeRangeValue
  onSelect: (value: TimeRangeValue) => void
  disabled?: boolean
  /** [开始占位, 结束占位] */
  placeholder?: [string, string]
  /** 是否可清空，默认 false */
  clearable?: boolean
  class?: string
}

const HOURS = Array.from({ length: 24 }, (_, index) => index)
const MINUTES = Array.from({ length: 60 }, (_, index) => index)

/** 时间范围：单个触发器，面板内同时选择开始与结束的时分 */
export function TimeRangePicker(props: TimeRangePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['value', 'onSelect', 'disabled', 'placeholder', 'clearable', 'class'])

  const start = () => local.value?.[0] ?? ''
  const end = () => local.value?.[1] ?? ''

  const [open, setOpen] = createSignal(false)
  const [startHour, setStartHour] = createSignal(9)
  const [startMinute, setStartMinute] = createSignal(0)
  const [endHour, setEndHour] = createSignal(18)
  const [endMinute, setEndMinute] = createSignal(0)

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  const openPanel = () => {
    if (local.disabled) return
    const now = new Date()
    const from = parseTime(start()) ?? { hour: 9, minute: 0 }
    const to = parseTime(end()) ?? { hour: Math.min(now.getHours() + 1, 23), minute: now.getMinutes() }
    setStartHour(from.hour)
    setStartMinute(from.minute)
    setEndHour(to.hour)
    setEndMinute(to.minute)
    setOpen(true)
  }

  const toggle = () => (open() ? setOpen(false) : openPanel())

  const commit = () => {
    let from = formatTime(startHour(), startMinute())
    let to = formatTime(endHour(), endMinute())
    if (from > to) [from, to] = [to, from]
    local.onSelect([from, to])
    setOpen(false)
  }

  const clear = () => {
    local.onSelect(emptyRange())
    setOpen(false)
  }

  const display = () => {
    if (!start() && !end()) {
      return rangePlaceholder(
        local.placeholder?.[0] ?? t.timePicker.start,
        local.placeholder?.[1] ?? t.timePicker.end,
      )
    }
    return rangePlaceholder(start() || t.timePicker.start, end() || '…')
  }

  const columns = (
    hour: () => number,
    minute: () => number,
    setHourValue: (value: number) => void,
    setMinuteValue: (value: number) => void,
  ) => (
    <>
      <div class="ew-time-picker__col">
        <div class="ew-time-picker__col-title">{t.timePicker.hour}</div>
        <div class="ew-time-picker__scroller">
          <For each={HOURS}>
            {value => (
              // 时间滚动列单元格数量多，保持原生 button 以维持列表语义与渲染性能
              <button
                type="button"
                class="ew-time-picker__cell"
                classList={{ 'ew-time-picker__cell--active': value === hour() }}
                onClick={() => setHourValue(value)}
              >
                {String(value).padStart(2, '0')}
              </button>
            )}
          </For>
        </div>
      </div>
      <div class="ew-time-picker__col">
        <div class="ew-time-picker__col-title">{t.timePicker.minute}</div>
        <div class="ew-time-picker__scroller">
          <For each={MINUTES}>
            {value => (
              // 时间滚动列单元格数量多，保持原生 button 以维持列表语义与渲染性能
              <button
                type="button"
                class="ew-time-picker__cell"
                classList={{ 'ew-time-picker__cell--active': value === minute() }}
                onClick={() => setMinuteValue(value)}
              >
                {String(value).padStart(2, '0')}
              </button>
            )}
          </For>
        </div>
      </div>
    </>
  )

  return (
    <div ref={setRootRef} class={cn('ew-time-picker ew-time-range-picker', local.class)}>
      <div class="ew-date-picker__field">
        {/* 复合触发器包含图标、区间值与清空位，不属于基础按钮，保留原生 button */}
        <button
          type="button"
          class="ew-time-picker__trigger"
          classList={{
            'ew-time-picker__trigger--open': open(),
            'ew-time-picker__trigger--placeholder': !start() && !end(),
            'ew-date-picker__trigger--clearable': local.clearable && (!!start() || !!end()),
          }}
          disabled={local.disabled}
          aria-haspopup="dialog"
          aria-expanded={open()}
          onClick={toggle}
        >
          <svg
            class="ew-date-picker__icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span class="ew-date-picker__value">{display()}</span>
        </button>
        <Show when={local.clearable && (!!start() || !!end())}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-date-picker__clear"
            aria-label={t.datePicker.clearLabel}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div class="ew-time-picker__panel ew-time-range-picker__panel" data-ew-popover>
          <div class="ew-time-range-picker__sections">
            <div class="ew-time-range-picker__section">
              <p class="ew-time-range-picker__caption">{t.timePicker.start}</p>
              <div class="ew-time-range-picker__cols">
                {columns(startHour, startMinute, setStartHour, setStartMinute)}
              </div>
            </div>
            <div class="ew-time-range-picker__section">
              <p class="ew-time-range-picker__caption">{t.timePicker.end}</p>
              <div class="ew-time-range-picker__cols">
                {columns(endHour, endMinute, setEndHour, setEndMinute)}
              </div>
            </div>
          </div>
          <div class="ew-time-picker__actions">
            <Show when={local.clearable}>
              <Button variant="ghost" size="sm" class="ew-date-picker__action" onClick={clear}>
                {t.datePicker.clear}
              </Button>
            </Show>
            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__action"
              onClick={() => setOpen(false)}
            >
              {t.timePicker.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              class="ew-date-picker__action ew-date-picker__action--primary"
              onClick={commit}
            >
              {t.timePicker.confirm}
            </Button>
          </div>
        </div>
      </Show>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 日期时间范围（日期范围 + 时间范围）
 * ------------------------------------------------------------------ */

export interface DateTimeRangePickerProps {
  /** 值格式 [YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm] */
  value: DateTimeRangeValue
  onSelect: (value: DateTimeRangeValue) => void
  disabled?: boolean
  /** 是否强制带时间，默认 true */
  requireTime?: boolean
  minDate?: string
  maxDate?: string
  class?: string
}

const datePartOf = (value: string) => formatDate(parseDateTime(value))
const timePartOf = (value: string) => {
  const date = parseDateTime(value)
  return date ? formatTime(date.getHours(), date.getMinutes()) : ''
}

/** 日期时间范围：日期范围与时间范围组合，任一侧修改都会同步到完整值 */
export function DateTimeRangePicker(props: DateTimeRangePickerProps) {
  const t = useLocale()
  const startValue = () => props.value?.[0] ?? ''
  const endValue = () => props.value?.[1] ?? ''

  const fallbackTime = () => (props.requireTime === false ? '' : '00:00')

  const onDates = (range: DateRangeValue) => {
    const timeStart = timePartOf(startValue()) || fallbackTime()
    const timeEnd = timePartOf(endValue()) || fallbackTime()
    props.onSelect([
      range[0] ? (timeStart ? `${range[0]}T${timeStart}` : range[0]) : '',
      range[1] ? (timeEnd ? `${range[1]}T${timeEnd}` : range[1]) : '',
    ])
  }

  const onTimes = (range: TimeRangeValue) => {
    if (!range[0] && !range[1]) {
      props.onSelect(['', ''])
      return
    }
    const dateStart = datePartOf(startValue()) || formatDate(new Date())
    const dateEnd = datePartOf(endValue()) || dateStart
    props.onSelect([
      range[0] ? `${dateStart}T${range[0]}` : '',
      range[1] ? `${dateEnd}T${range[1]}` : '',
    ])
  }

  return (
    <div class={cn('ew-datetime-range-picker', props.class)}>
      <DateRangePicker
        value={[datePartOf(startValue()), datePartOf(endValue())]}
        onSelect={onDates}
        disabled={props.disabled}
        minDate={props.minDate}
        maxDate={props.maxDate}
        placeholder={[t.datePicker.startDate, t.datePicker.endDate]}
      />
      <span class="ew-datetime-range-picker__sep">·</span>
      <TimeRangePicker
        value={[timePartOf(startValue()), timePartOf(endValue())]}
        onSelect={onTimes}
        disabled={props.disabled || !datePartOf(startValue())}
        placeholder={[t.timePicker.start, t.timePicker.end]}
      />
    </div>
  )
}
