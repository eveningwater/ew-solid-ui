import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { buildCalendar, formatDate, pad, parseDate, shiftMonth } from '../../utils/date'
import { cn } from '../../utils/cn'

export interface CalendarProps {
  /** YYYY-MM-DD，受控选中值 / Controlled selected value in YYYY-MM-DD */
  value?: string
  onSelect?: (value: string) => void
  /** 初始视图：month 显示日期网格，year 显示月份网格 / Initial view: month shows the day grid, year shows the month grid */
  mode?: 'month' | 'year'
  fullscreen?: boolean
  /** 日期单元格补充内容 / Extra content for day cells */
  cellRender?: (date: Date) => JSX.Element
  class?: string
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index)

/** 日历：复用 buildCalendar / shiftMonth，month 与 year 两级视图 / Calendar: reuses buildCalendar / shiftMonth with two-level month and year views */
export function Calendar(props: CalendarProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'mode',
    'fullscreen',
    'cellRender',
    'class',
  ])

  const initial = parseDate(local.value ?? '') ?? new Date()
  const [cursor, setCursor] = createSignal({
    year: initial.getFullYear(),
    month: initial.getMonth(),
  })
  const [view, setView] = createSignal<'day' | 'month'>(local.mode === 'year' ? 'month' : 'day')

  const today = new Date()
  const selected = createMemo(() => parseDate(local.value ?? ''))
  const weeks = createMemo(() => buildCalendar(cursor().year, cursor().month))

  const isSelectedDay = (date: Date) =>
    !!selected() && selected()!.getFullYear() === date.getFullYear() &&
    selected()!.getMonth() === date.getMonth() &&
    selected()!.getDate() === date.getDate()

  const isToday = (date: Date) =>
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()

  const shift = (delta: number) => {
    if (view() === 'day') {
      setCursor(shiftMonth(cursor().year, cursor().month, delta))
    } else {
      setCursor({ year: cursor().year + delta, month: cursor().month })
    }
  }

  const pickDay = (date: Date) => {
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
    local.onSelect?.(formatDate(date))
  }

  const pickMonth = (month: number) => {
    setCursor({ year: cursor().year, month })
    setView('day')
  }

  const title = () =>
    view() === 'day'
      ? `${cursor().year}${t.datePicker.yearUnit}${pad(cursor().month + 1)}${t.datePicker.monthUnit}`
      : `${cursor().year}${t.datePicker.yearUnit}`

  return (
    <div class={cn('ew-calendar', local.fullscreen && 'ew-calendar--fullscreen', local.class)}>
      <div class="ew-calendar__header">
        <Button
          variant="ghost"
          size="sm"
          class="ew-calendar__nav"
          aria-label={view() === 'day' ? t.datePicker.prevMonth : t.calendar.prevYear}
          onClick={() => shift(-1)}
        >
          <Icon name="chevron-left" size="sm" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          class="ew-calendar__title"
          onClick={() => setView(view() === 'day' ? 'month' : 'day')}
        >
          {title()}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          class="ew-calendar__nav"
          aria-label={view() === 'day' ? t.datePicker.nextMonth : t.calendar.nextYear}
          onClick={() => shift(1)}
        >
          <Icon name="chevron-right" size="sm" />
        </Button>
      </div>

      <Show
        when={view() === 'day'}
        fallback={
          <div class="ew-calendar__months">
            <For each={MONTHS}>
              {month => (
                // 月份网格是固定 12 个单元格，plain 变体直出原生 button，不额外引入实例与包裹层
                // The month grid has a fixed 12 cells, so the plain variant renders a native button without extra instances or wrappers
                <Button
                  variant="plain"
                  class={cn('ew-calendar__month', {
                    'ew-calendar__month--selected':
                      cursor().year === selected()?.getFullYear() &&
                      month === selected()?.getMonth(),
                    'ew-calendar__month--current':
                      cursor().year === today.getFullYear() && month === today.getMonth(),
                  })}
                  onClick={() => pickMonth(month)}
                >
                  {month + 1}
                  {t.datePicker.monthUnit}
                </Button>
              )}
            </For>
          </div>
        }
      >
        <div class="ew-calendar__weekdays">
          <For each={t.datePicker.weekdays}>{day => <span>{day}</span>}</For>
        </div>
        <div class="ew-calendar__grid">
          <For each={weeks()}>
            {week => (
              <For each={week}>
                {cell => (
                  // 日期格数量多，plain 变体直出原生 button，保留 grid 子项与渲染性能
                  // There are many day cells, so the plain variant renders a native button to keep grid children and rendering performance
                  <Button
                    variant="plain"
                    class={cn('ew-calendar__cell', {
                      'ew-calendar__cell--outside': !cell.inCurrentMonth,
                      'ew-calendar__cell--today': isToday(cell.date),
                      'ew-calendar__cell--selected': isSelectedDay(cell.date),
                    })}
                    onClick={() => pickDay(cell.date)}
                  >
                    <span class="ew-calendar__day">{cell.date.getDate()}</span>
                    <Show when={local.cellRender}>{render => render()(cell.date)}</Show>
                  </Button>
                )}
              </For>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
