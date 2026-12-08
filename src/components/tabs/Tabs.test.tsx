import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Tabs, type TabItem } from './Tabs'

const items: TabItem[] = [
  { key: 'overview', label: '概览', children: '概览面板内容' },
  { key: 'api', label: 'API', children: 'API 面板内容' },
]

describe('Tabs', () => {
  it('默认选中第一个标签并渲染对应面板', () => {
    const { getAllByRole, getByRole } = render(() => <Tabs items={items} />)

    const tabs = getAllByRole('tab')
    expect(tabs).toHaveLength(2)
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tabpanel').textContent).toBe('概览面板内容')
    expect(getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tabs[0].id)
  })

  it('点击其它标签切换面板并触发 onChange', () => {
    const onChange = vi.fn()
    const { getAllByRole, getByRole } = render(() => <Tabs items={items} onChange={onChange} />)

    fireEvent.click(getAllByRole('tab')[1])

    expect(onChange).toHaveBeenCalledWith('api')
    expect(getAllByRole('tab')[1].getAttribute('aria-selected')).toBe('true')
    expect(getAllByRole('tab')[1].getAttribute('tabindex')).toBe('0')
    expect(getAllByRole('tab')[0].getAttribute('tabindex')).toBe('-1')
    expect(getByRole('tabpanel').textContent).toBe('API 面板内容')
  })

  it('disabled 的标签不可用', () => {
    const { getByRole } = render(() => (
      <Tabs items={[...items, { key: 'disabled', label: '禁用', disabled: true }]} />
    ))

    const disabledTab = getByRole('tab', { name: '禁用' })
    expect(disabledTab).toHaveProperty('disabled', true)
  })

  it('受控 activeKey 决定选中项', () => {
    const { getAllByRole, getByRole } = render(() => (
      <Tabs items={items} activeKey="api" />
    ))

    expect(getAllByRole('tab')[1].getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tabpanel').textContent).toBe('API 面板内容')
  })

  it('没有 children 时只渲染标签栏，不生成空面板', () => {
    const { container, getAllByRole, queryByRole } = render(() => (
      <Tabs items={[{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]} />
    ))

    expect(getAllByRole('tab')).toHaveLength(2)
    expect(queryByRole('tabpanel')).toBeNull()
    expect(container.querySelector('.ew-tabs__panel')).toBeNull()
    expect(getAllByRole('tab')[0].getAttribute('aria-controls')).toBeNull()
  })

  it('key 含空格等字符时 id 归一化，aria 关联仍然成立', () => {
    const { getAllByRole, getByRole } = render(() => (
      <Tabs items={[{ key: 'user info', label: 'User', children: '用户信息' }]} />
    ))

    const tab = getAllByRole('tab')[0]
    expect(tab.id).toBe('ew-tabs-tab-user-info')
    expect(getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab.id)
  })

  it('activeKey 失效或首项禁用时回退到首个可用项', () => {
    const { getAllByRole, getByRole } = render(() => (
      <Tabs
        activeKey="missing"
        items={[
          { key: 'off', label: 'Off', disabled: true, children: '禁用面板' },
          { key: 'on', label: 'On', children: '可用面板' },
        ]}
      />
    ))

    expect(getAllByRole('tab')[1].getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tabpanel').textContent).toBe('可用面板')
  })
})
