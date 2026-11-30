import { render } from '@solidjs/testing-library'
import { describe, expect, it } from 'vitest'
import { ProDescriptions } from './ProDescriptions'

const data = { name: 'Ada', email: 'ada@ew.dev', status: 'active' }

describe('ProDescriptions', () => {
  it('按 key 取值渲染', () => {
    const { getByText } = render(() => (
      <ProDescriptions
        data={data}
        title="Profile"
        items={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
        ]}
      />
    ))
    expect(getByText('Profile')).toBeTruthy()
    expect(getByText('Ada')).toBeTruthy()
    expect(getByText('ada@ew.dev')).toBeTruthy()
  })

  it('render 优先于 key 并接收完整数据', () => {
    const { getByText } = render(() => (
      <ProDescriptions
        data={data}
        items={[{ key: 'status', label: 'Status', render: row => <b>{row.status.toUpperCase()}</b> }]}
      />
    ))
    expect(getByText('ACTIVE')).toBeTruthy()
  })

  it('无 data 时展示空态', () => {
    const { container } = render(() => (
      <ProDescriptions items={[{ key: 'name', label: 'Name' }]} emptyText="Nothing" />
    ))
    expect(container.querySelector('.ew-pro-descriptions__empty')).toBeTruthy()
    expect(container.textContent).toContain('Nothing')
  })

  it('loading 时展示骨架屏', () => {
    const { container, queryByText } = render(() => (
      <ProDescriptions data={data} loading items={[{ key: 'name', label: 'Name' }]} />
    ))
    expect(queryByText('Ada')).toBeNull()
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
  })

  it('合并外部 class', () => {
    const { container } = render(() => (
      <ProDescriptions class="custom" data={data} items={[]} />
    ))
    expect(container.querySelector('.ew-pro-descriptions')?.classList.contains('custom')).toBe(true)
  })
})
