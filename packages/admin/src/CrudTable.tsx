import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button, Icon, confirmDialog, toast, useLocale, type TableColumn } from 'ew-solid-ui'
import { ProTable, type ProTableProps } from 'ew-solid-pro'

export interface CrudTableProps<T> extends Omit<ProTableProps<T>, 'columns' | 'toolbar'> {
  columns: TableColumn<T>[]
  /** 提供后工具栏出现「新建」按钮 */
  onCreate?: () => void
  createText?: string
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void | Promise<void>
  /** 自定义删除确认文案；返回 false 跳过确认 */
  deleteConfirm?: (row: T) => string | false
  /** 行内额外操作，展示在编辑 / 删除之前 */
  rowActions?: (row: T) => JSX.Element
  toolbar?: JSX.Element
  actionColumnTitle?: string
  actionColumnWidth?: string
  /** 删除成功后是否 toast 提示，默认 true */
  notifyOnDelete?: boolean
}

/**
 * CRUD 表格：ProTable + 工具栏「新建」+ 操作列（编辑 / 删除）。
 * 删除默认二次确认，需在应用根节点挂载 <ConfirmHost /> 或使用 <AdminProvider />。
 */
export function CrudTable<T>(props: CrudTableProps<T>) {
  const t = useLocale()
  const [local, rest] = splitProps(props, [
    'columns',
    'onCreate',
    'createText',
    'onEdit',
    'onDelete',
    'deleteConfirm',
    'rowActions',
    'toolbar',
    'actionColumnTitle',
    'actionColumnWidth',
    'notifyOnDelete',
  ])
  const [deletingKey, setDeletingKey] = createSignal<string | null>(null)

  const rowKeyOf = (row: T) => rest.rowKey(row)

  const handleDelete = async (row: T) => {
    const key = rowKeyOf(row)
    const custom = local.deleteConfirm?.(row)
    const message =
      typeof custom === 'string' && custom ? custom : t.admin.deleteConfirm(String(key))
    if (custom !== false) {
      const ok = await confirmDialog({ message, danger: true })
      if (!ok) return
    }

    setDeletingKey(key)
    try {
      await local.onDelete?.(row)
      if (local.notifyOnDelete !== false) toast.success(t.admin.deleteSuccess)
    } finally {
      setDeletingKey(null)
    }
  }

  const actionColumn = (): TableColumn<T> => ({
    key: '__actions',
    title: local.actionColumnTitle ?? t.admin.actions,
    width: local.actionColumnWidth ?? '160px',
    align: 'right',
    render: row => (
      <div class="ew-admin-crud__actions">
        {local.rowActions?.(row)}
        <Show when={local.onEdit}>
          <Button variant="link" size="sm" onClick={() => local.onEdit?.(row)}>
            {t.admin.edit}
          </Button>
        </Show>
        <Show when={local.onDelete}>
          <Button
            variant="link"
            size="sm"
            disabled={deletingKey() === rowKeyOf(row)}
            onClick={() => void handleDelete(row)}
          >
            {t.admin.delete}
          </Button>
        </Show>
      </div>
    ),
  })

  const hasActions = () => !!local.onEdit || !!local.onDelete || !!local.rowActions
  const columns = () => (hasActions() ? [...local.columns, actionColumn()] : local.columns)

  const toolbar = () => (
    <>
      <Show when={local.onCreate}>
        <Button variant="primary" size="sm" onClick={local.onCreate}>
          <Icon name="plus" size="xs" />
          {local.createText ?? t.admin.create}
        </Button>
      </Show>
      {local.toolbar}
    </>
  )

  return <ProTable {...rest} columns={columns()} toolbar={toolbar()} />
}
