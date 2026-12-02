import { For, Show, createMemo, createSignal, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { clamp } from '../../utils/number'
import { Button } from '../button'
import { InputField } from '../field'
import { Select } from '../select'
import { buildPageItems, getTotalPages } from './range'

export type PaginationItemType = 'page' | 'prev' | 'next' | 'jump-prev' | 'jump-next'

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  /** 页码或每页条数变化；切换条数时页码重置为 1 / Page or page-size change; the page resets to 1 when the size changes */
  onChange: (page: number, pageSize: number) => void
  /** 切换每页条数时额外回调 / Extra callback fired when the page size changes */
  onShowSizeChange?: (page: number, pageSize: number) => void
  /** 当前页两侧各展示几个页码，默认 1 / Page buttons shown on each side of the current page, defaults to 1 */
  siblingCount?: number
  /** 是否展示左侧统计信息，默认 true / Show the summary on the left, defaults to true */
  showInfo?: boolean
  /** 自定义左侧统计文案，优先于 showInfo / Custom summary on the left, takes precedence over showInfo */
  showTotal?: (total: number, range: [number, number]) => JSX.Element
  /** 展示每页条数切换器 / Show the page-size switcher */
  showSizeChanger?: boolean
  /** 每页条数可选项，默认 [10, 20, 50, 100] / Page-size options, defaults to [10, 20, 50, 100] */
  pageSizeOptions?: number[]
  /** 展示跳页输入框 / Show the quick jumper input */
  showQuickJumper?: boolean
  /** 自定义页码 / 上一页 / 下一页 / 省略号渲染 / Custom renderer for pages / prev / next / ellipsis */
  itemRender?: (page: number, type: PaginationItemType, element: JSX.Element) => JSX.Element
  disabled?: boolean
  class?: string
}

/** 受控分页：支持条数切换、快速跳页、自定义统计与 itemRender 定制 / Controlled pagination: page-size switching, quick jump, custom summary and itemRender */
export function Pagination(props: PaginationProps) {
  const t = useLocale()
  const [jump, setJump] = createSignal('')

  const totalPages = createMemo(() => getTotalPages(props.total, props.pageSize))
  const currentPage = createMemo(() => clamp(props.page, 1, totalPages()))
  const items = createMemo(() =>
    buildPageItems({
      page: currentPage(),
      totalPages: totalPages(),
      siblingCount: props.siblingCount,
    }),
  )
  const sizeOptions = createMemo(() =>
    (props.pageSizeOptions ?? [10, 20, 50, 100]).map(size => ({
      value: String(size),
      label: t.pagination.pageSize(size),
    })),
  )
  const range = createMemo<[number, number]>(() => {
    if (props.total <= 0) return [0, 0]
    return [
      (currentPage() - 1) * props.pageSize + 1,
      Math.min(props.total, currentPage() * props.pageSize),
    ]
  })

  const go = (target: number) => {
    if (props.disabled) return
    const next = clamp(target, 1, totalPages())
    if (next !== props.page) props.onChange(next, props.pageSize)
  }

  const changeSize = (raw: string) => {
    const size = Number(raw)
    if (!Number.isFinite(size) || size === props.pageSize) return
    props.onShowSizeChange?.(1, size)
    props.onChange(1, size)
  }

  const submitJump = () => {
    const target = Number.parseInt(jump(), 10)
    if (!Number.isFinite(target)) return
    go(target)
    setJump('')
  }

  const renderItem = (page: number, type: PaginationItemType, element: JSX.Element) =>
    props.itemRender ? props.itemRender(page, type, element) : element

  /** 省略号位于当前页之前时按 jump-prev 处理，便于自定义图标 / Ellipses before the current page are typed jump-prev so custom icons can differ */
  const ellipsisType = (index: number): PaginationItemType => {
    const nextPage = items()
      .slice(index + 1)
      .find(item => isNumber(item)) as number | undefined
    return nextPage !== undefined && nextPage < currentPage() ? 'jump-prev' : 'jump-next'
  }

  return (
    <nav class={cn('ew-pagination', props.class)} aria-label={t.pagination.label}>
      <Show when={props.showInfo !== false || props.showTotal}>
        <span class="ew-pagination__info">
          {props.showTotal
            ? props.showTotal(props.total, range())
            : t.pagination.info(props.total, currentPage(), totalPages())}
        </span>
      </Show>

      <Show when={props.showSizeChanger}>
        <span class="ew-pagination__size">
          <Select
            size="sm"
            full
            value={String(props.pageSize)}
            options={sizeOptions()}
            disabled={props.disabled}
            onSelect={changeSize}
          />
        </span>
      </Show>

      {renderItem(
        currentPage() - 1,
        'prev',
        <Button
          size="sm"
          class="ew-pagination__btn"
          disabled={props.disabled || currentPage() <= 1}
          aria-label={t.pagination.prev}
          onClick={() => go(currentPage() - 1)}
        >
          {t.pagination.prev}
        </Button>,
      )}

      <For each={items()}>
        {(item, index) =>
          isNumber(item)
            ? renderItem(
                item,
                'page',
                <Button
                  size="sm"
                  variant={item === currentPage() ? 'primary' : 'default'}
                  class="ew-pagination__btn"
                  disabled={props.disabled}
                  aria-current={item === currentPage() ? 'page' : undefined}
                  onClick={() => go(item)}
                >
                  {item}
                </Button>,
              )
            : renderItem(
                0,
                ellipsisType(index()),
                <span class="ew-pagination__ellipsis">…</span>,
              )
        }
      </For>

      {renderItem(
        currentPage() + 1,
        'next',
        <Button
          size="sm"
          class="ew-pagination__btn"
          disabled={props.disabled || currentPage() >= totalPages()}
          aria-label={t.pagination.next}
          onClick={() => go(currentPage() + 1)}
        >
          {t.pagination.next}
        </Button>,
      )}

      <Show when={props.showQuickJumper}>
        <span class="ew-pagination__jumper">
          {t.pagination.jumpTo}
          <InputField
            size="sm"
            class="ew-pagination__jump-input"
            type="text"
            inputMode="numeric"
            value={jump()}
            disabled={props.disabled}
            aria-label={t.pagination.jumpTo}
            onInput={value => setJump(value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                submitJump()
              }
            }}
          />
          {t.pagination.page}
          <Button size="sm" disabled={props.disabled} onClick={submitJump}>
            {t.pagination.jump}
          </Button>
        </span>
      </Show>
    </nav>
  )
}
