import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { DataTable, type TableColumn } from './DataTable'

interface Row {
  id: string
  title: string
  status: string
}

const rows: Row[] = [
  { id: 'r1', title: '作品一', status: '公开' },
  { id: 'r2', title: '作品二', status: '草稿' },
]

const columns: TableColumn<Row>[] = [
  { key: 'title', title: '标题', field: 'title' },
  { key: 'status', title: '状态', render: row => <span>{row.status}</span> },
]

describe('DataTable', () => {
  it('渲染表头与所有数据行', () => {
    const { getAllByRole, getByRole, getByText } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} />
    ))

    expect(getByRole('table')).toBeTruthy()
    expect(getAllByRole('columnheader').map(cell => cell.textContent)).toEqual(['标题', '状态'])
    expect(getAllByRole('row')).toHaveLength(3)
    expect(getByText('作品一')).toBeTruthy()
    expect(getByText('草稿')).toBeTruthy()
  })

  it('空数据展示自定义空文本', () => {
    const { getAllByRole, getByText } = render(() => (
      <DataTable columns={columns} data={[]} rowKey={row => row.id} emptyText="没有匹配的作品" />
    ))

    expect(getByText('没有匹配的作品')).toBeTruthy()
    expect(getAllByRole('row')).toHaveLength(1)
  })

  it('loading 时只展示加载行', () => {
    const { getAllByRole, getByText } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} loading />
    ))

    expect(getByText('加载中…')).toBeTruthy()
    expect(getAllByRole('row')).toHaveLength(2)
  })

  it('开启选择后行勾选与全选都会回调', () => {
    const onSelect = vi.fn()
    const onSelectAll = vi.fn()
    const { getAllByRole } = render(() => (
      <DataTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        selectable
        selectedKeys={[]}
        onSelect={onSelect}
        onSelectAll={onSelectAll}
      />
    ))

    const checkboxes = getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(rows.length + 1)

    fireEvent.click(checkboxes[0])
    expect(onSelectAll).toHaveBeenCalledWith(true)

    fireEvent.click(checkboxes[1])
    expect(onSelect).toHaveBeenCalledWith('r1', true)
  })
})
