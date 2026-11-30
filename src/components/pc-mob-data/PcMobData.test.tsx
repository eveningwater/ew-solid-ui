import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { PcMobData, type PcMobDataColumn } from './PcMobData'

interface Row {
  id: string
  title: string
  status: string
  updated: string
}

const rows: Row[] = [
  { id: 'r1', title: '作品一', status: '公开', updated: '2026-11-01' },
  { id: 'r2', title: '作品二', status: '草稿', updated: '2026-11-02' },
]

const columns: PcMobDataColumn<Row>[] = [
  { key: 'title', title: '标题', field: 'title' },
  { key: 'status', title: '状态', field: 'status' },
  { key: 'updated', title: '更新时间', field: 'updated', hideOnMobile: true },
  {
    key: 'action',
    title: '操作',
    render: row => <button type="button">查看 {row.title}</button>,
  },
]

describe('PcMobData', () => {
  it('桌面端渲染表格，移动端渲染卡片', () => {
    const { container, getAllByRole, getAllByText } = render(() => (
      <PcMobData columns={columns} data={rows} rowKey={row => row.id} />
    ))

    expect(getAllByRole('columnheader').length).toBe(columns.length)
    // 表头 1 行 + 数据 2 行
    expect(getAllByRole('row').length).toBe(3)
    // 桌面表格与移动卡片各出现一次
    expect(getAllByText('作品一').length).toBe(2)
    expect(container.querySelectorAll('.ew-pc-mob-data__card')).toHaveLength(2)
  })

  it('移动端卡片按 hideOnMobile / mobileColumnCount 裁剪列，操作列单独渲染', () => {
    const { container } = render(() => (
      <PcMobData
        columns={columns}
        data={rows.slice(0, 1)}
        rowKey={row => row.id}
        actionKey="action"
        mobileColumnCount={2}
      />
    ))

    const card = container.querySelector('.ew-pc-mob-data__card') as HTMLElement
    const labels = Array.from(card.querySelectorAll('.ew-pc-mob-data__card-label')).map(
      el => el.textContent,
    )
    expect(labels).toEqual(['标题：', '状态：'])
    expect(card.querySelector('.ew-pc-mob-data__card-actions')?.textContent).toContain('查看 作品一')
    expect(card.textContent).not.toContain('更新时间')
  })

  it('移动端卡片勾选复选框触发 onSelect', () => {
    const onSelect = vi.fn()
    const { container } = render(() => (
      <PcMobData
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        selectable
        selectedKeys={[]}
        onSelect={onSelect}
      />
    ))

    const inputs = container.querySelectorAll<HTMLInputElement>(
      '.ew-pc-mob-data__mobile input[type="checkbox"]',
    )
    expect(inputs.length).toBe(2)

    fireEvent.click(inputs[0])
    expect(onSelect).toHaveBeenCalledWith('r1', true)
  })

  it('loading 时桌面与移动端都展示加载态', () => {
    const { container, getAllByText } = render(() => (
      <PcMobData columns={columns} data={rows} rowKey={row => row.id} loading />
    ))

    expect(getAllByText('加载中…').length).toBe(2)
    expect(container.querySelectorAll('.ew-pc-mob-data__card')).toHaveLength(0)
  })
})
