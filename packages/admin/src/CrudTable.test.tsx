import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { AdminProvider } from './AdminProvider'
import { CrudTable } from './CrudTable'

interface Row {
  id: string
  name: string
}

const rows: Row[] = [{ id: '1', name: 'Alice' }]
const columns = [{ key: 'name', title: '名称', field: 'name' as const }]

describe('CrudTable', () => {
  it('工具栏新建与行内编辑回调', () => {
    const onCreate = vi.fn()
    const onEdit = vi.fn()
    const { getByText } = render(() => (
      <AdminProvider>
        <CrudTable
          columns={columns}
          data={rows}
          rowKey={row => row.id}
          onCreate={onCreate}
          onEdit={onEdit}
        />
      </AdminProvider>
    ))

    fireEvent.click(getByText('新建'))
    expect(onCreate).toHaveBeenCalledTimes(1)

    fireEvent.click(getByText('编辑'))
    expect(onEdit).toHaveBeenCalledWith(rows[0])
  })

  it('未提供任何行操作时不渲染操作列', () => {
    const { queryByText } = render(() => (
      <CrudTable columns={columns} data={rows} rowKey={row => row.id} />
    ))

    expect(queryByText('操作')).toBeNull()
  })

  it('删除默认二次确认', async () => {
    const onDelete = vi.fn()
    const { getByText } = render(() => (
      <AdminProvider>
        <CrudTable columns={columns} data={rows} rowKey={row => row.id} onDelete={onDelete} />
      </AdminProvider>
    ))

    fireEvent.click(getByText('删除'))
    await waitFor(() => expect(screen.getByText('确定')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(rows[0]))
  })

  it('deleteConfirm 返回 false 时跳过确认直接删除', async () => {
    const onDelete = vi.fn()
    const { getByText } = render(() => (
      <CrudTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        onDelete={onDelete}
        deleteConfirm={() => false}
      />
    ))

    fireEvent.click(getByText('删除'))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(rows[0]))
  })
})
