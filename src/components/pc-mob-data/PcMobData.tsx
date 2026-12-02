import { For, Show, splitProps, type JSX } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { Card } from '../card'
import { Checkbox } from '../checkbox'
import { DataTable, type TableColumn } from '../table'

export interface PcMobDataColumn<T> extends TableColumn<T> {
  /** 移动端卡片里隐藏该列 / Hide this column in the mobile card */
  hideOnMobile?: boolean
}

export interface PcMobDataProps<T> {
  columns: PcMobDataColumn<T>[]
  data: T[]
  /** 行唯一标识 / Unique row key */
  rowKey: (row: T) => string
  loading?: boolean
  emptyText?: string
  /** 是否开启行选择 / Enable row selection */
  selectable?: boolean
  selectedKeys?: string[]
  onSelect?: (key: string, checked: boolean) => void
  onSelectAll?: (checked: boolean) => void
  allChecked?: boolean
  someChecked?: boolean
  /** 操作列 key，该列在移动端卡片底部单独渲染，默认 action / Action column key; rendered separately at the bottom of the mobile card, defaults to action */
  actionKey?: string
  /** 移动端卡片最多展示几列，默认 3 / Max columns shown in the mobile card, defaults to 3 */
  mobileColumnCount?: number
  class?: string
}

/**
 * PC / 移动端响应式数据组合：宽屏渲染 DataTable，窄屏（<=768px）渲染 Card 列表。
 * Responsive PC / mobile data combo: DataTable on wide screens, Card list below 768px.
 * 表格能力全部委托给 DataTable，卡片能力委托给 Card，本组件只负责断点切换与列裁剪。
 * Table behaviour is delegated to DataTable and card behaviour to Card; this component
 * only handles breakpoint switching and column trimming.
 */
export function PcMobData<T>(props: PcMobDataProps<T>) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'columns',
    'data',
    'rowKey',
    'loading',
    'emptyText',
    'selectable',
    'selectedKeys',
    'onSelect',
    'onSelectAll',
    'allChecked',
    'someChecked',
    'actionKey',
    'mobileColumnCount',
    'class',
  ])

  const columns = () => local.columns ?? []
  const actionKey = () => local.actionKey ?? 'action'
  const checked = (row: T) => local.selectedKeys?.includes(local.rowKey(row)) ?? false

  const actionColumn = () => columns().find(column => column.key === actionKey())
  const mobileColumns = () =>
    columns()
      .filter(column => !column.hideOnMobile && column.key !== actionKey())
      .slice(0, local.mobileColumnCount ?? 3)

  const cellContent = (column: TableColumn<T>, row: T, index: number) => {
    if (column.render) return column.render(row, index)
    if (column.field) return row[column.field] as JSX.Element
    return ''
  }

  return (
    <div class={cn('ew-pc-mob-data', local.class)}>
      <div class="ew-pc-mob-data__desktop">
        <DataTable
          columns={columns()}
          data={local.data}
          rowKey={local.rowKey}
          loading={local.loading}
          emptyText={local.emptyText}
          selectable={local.selectable}
          selectedKeys={local.selectedKeys}
          onSelect={local.onSelect}
          onSelectAll={local.onSelectAll}
          allChecked={local.allChecked}
          someChecked={local.someChecked}
        />
      </div>

      <div class="ew-pc-mob-data__mobile">
        <Show
          when={!local.loading && local.data.length > 0}
          fallback={
            <div class="ew-pc-mob-data__empty">
              {local.loading ? t.table.loading : (local.emptyText ?? t.table.empty)}
            </div>
          }
        >
          <For each={local.data}>
            {(row, index) => (
              <Card class="ew-pc-mob-data__card" bodyClass="ew-pc-mob-data__card-main">
                <Show when={local.selectable}>
                  <Checkbox
                    checked={checked(row)}
                    ariaLabel={t.table.selectRow}
                    onChange={next => local.onSelect?.(local.rowKey(row), next)}
                  />
                </Show>
                <div class="ew-pc-mob-data__card-body">
                  <For each={mobileColumns()}>
                    {column => (
                      <div class="ew-pc-mob-data__card-line">
                        <span class="ew-pc-mob-data__card-label">{column.title}：</span>
                        <span class="ew-pc-mob-data__card-value">
                          {cellContent(column, row, index())}
                        </span>
                      </div>
                    )}
                  </For>
                  <Show when={actionColumn()}>
                    <div class="ew-pc-mob-data__card-actions">
                      {cellContent(actionColumn()!, row, index())}
                    </div>
                  </Show>
                </div>
              </Card>
            )}
          </For>
        </Show>
      </div>
    </div>
  )
}
