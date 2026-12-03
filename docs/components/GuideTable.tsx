import { createMemo } from 'solid-js'
import { DataTable, type TableColumn } from 'ew-solid-ui'
import type { Lang, Localized } from '../types'

/** 文档表格里的一行：name 用作 rowKey，其余列可选 / A docs table row; name doubles as rowKey, other columns are optional */
export interface ApiRow {
  name: string
  type?: string
  default?: string
  desc?: Localized
}

/**
 * 文档静态表格：统一用组件库的 DataTable 渲染，外层沿用 API 表格的卡片样式。
 * Static docs table: rendered with the library's DataTable, wrapped in the API-table card styling.
 */
export function GuideTable<T>(props: {
  columns: TableColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T) => string
}) {
  return (
    <div class="doc-table-wrap doc-api-table">
      <DataTable columns={props.columns} data={props.rows as T[]} rowKey={props.rowKey} />
    </div>
  )
}

/** 常用 API 表：属性 / 类型 / 默认值 / 说明，列可按页面裁剪 / Standard API table: name / type / default / description, with optional columns */
export function ApiTable<T extends ApiRow>(props: {
  lang: Lang
  rows: readonly T[]
  nameTitle?: string
  typeTitle?: string
  defaultTitle?: string
  descTitle?: string
  hideType?: boolean
  hideDefault?: boolean
}) {
  const zh = () => props.lang === 'zh'
  const columns = createMemo<TableColumn<T>[]>(() => {
    const next: TableColumn<T>[] = [
      {
        key: 'name',
        title: props.nameTitle ?? (zh() ? '属性' : 'Prop'),
        render: row => <code>{row.name}</code>,
      },
    ]

    if (!props.hideType) {
      next.push({
        key: 'type',
        title: props.typeTitle ?? (zh() ? '类型' : 'Type'),
        render: row => <code class="doc-type">{row.type}</code>,
      })
    }

    if (!props.hideDefault) {
      next.push({
        key: 'default',
        title: props.defaultTitle ?? (zh() ? '默认值' : 'Default'),
        render: row => row.default ?? '—',
      })
    }

    next.push({
      key: 'desc',
      title: props.descTitle ?? (zh() ? '说明' : 'Description'),
      render: row => (row.desc ? row.desc[props.lang] : ''),
    })
    return next
  })

  return <GuideTable columns={columns()} rows={props.rows} rowKey={row => row.name} />
}