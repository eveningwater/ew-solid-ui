import { For, Show, type JSX } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { Checkbox } from '../checkbox'

export interface TableColumn<T> {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
  render?: (row: T, index: number) => JSX.Element
  field?: keyof T
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  /** 行唯一标识 */
  rowKey: (row: T) => string
  loading?: boolean
  emptyText?: string
  /** 是否开启行选择 */
  selectable?: boolean
  selectedKeys?: string[]
  onSelect?: (key: string, checked: boolean) => void
  onSelectAll?: (checked: boolean) => void
  allChecked?: boolean
  someChecked?: boolean
  class?: string
}

/**
 * 纯 PC 数据表格：标准 table 渲染，列定义、行选择、加载与空态。
 * 需要「PC 表格 + 移动端卡片」的响应式组合请用 PcMobData。
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const t = useLocale()
  const columns = () => props.columns ?? []
  const checked = (row: T) => props.selectedKeys?.includes(props.rowKey(row)) ?? false
  const columnsCount = () => columns().length + (props.selectable ? 1 : 0)

  const cellContent = (column: TableColumn<T>, row: T, index: number) => {
    if (column.render) return column.render(row, index)
    if (column.field) return row[column.field] as JSX.Element
    return ''
  }

  return (
    <div class={cn('ew-table', props.class)}>
      <div class="ew-table__scroll">
        <table class="ew-table__table">
          <thead>
            <tr>
              <Show when={props.selectable}>
                <th class="ew-table__th ew-table__check" style={{ width: '36px' }}>
                  <Checkbox
                    checked={props.allChecked ?? false}
                    indeterminate={(props.someChecked ?? false) && !(props.allChecked ?? false)}
                    ariaLabel={t.table.selectAll}
                    onChange={next => props.onSelectAll?.(next)}
                  />
                </th>
              </Show>
              <For each={columns()}>
                {column => (
                  <th
                    class="ew-table__th"
                    style={{ width: column.width, 'text-align': column.align ?? 'left' }}
                  >
                    {column.title}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <Show when={props.loading}>
              <tr>
                <td class="ew-table__loading" colSpan={columnsCount()}>
                  {t.table.loading}
                </td>
              </tr>
            </Show>
            <Show when={!props.loading}>
              <For each={props.data}>
                {(row, index) => (
                  <tr class="ew-table__row">
                    <Show when={props.selectable}>
                      <td class="ew-table__td ew-table__check">
                        <Checkbox
                          checked={checked(row)}
                          ariaLabel={t.table.selectRow}
                          onChange={next => props.onSelect?.(props.rowKey(row), next)}
                        />
                      </td>
                    </Show>
                    <For each={columns()}>
                      {column => (
                        <td
                          class="ew-table__td"
                          style={{ width: column.width, 'text-align': column.align ?? 'left' }}
                        >
                          {cellContent(column, row, index())}
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </Show>
          </tbody>
        </table>
      </div>
      <Show when={!props.loading && props.data.length === 0}>
        <div class="ew-table__empty">{props.emptyText ?? t.table.empty}</div>
      </Show>
    </div>
  )
}
