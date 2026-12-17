import { createSignal } from 'solid-js'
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

  it('方向键跳过禁用项并移动焦点', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(() => (
      <Tabs
        items={[
          { key: 'a', label: 'A', children: 'A 面板' },
          { key: 'off', label: 'Off', disabled: true },
          { key: 'b', label: 'B', children: 'B 面板' },
        ]}
        onChange={onChange}
      />
    ))
    const tabs = getAllByRole('tab')

    tabs[0].focus()
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' })

    expect(onChange).toHaveBeenLastCalledWith('b')
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
    expect(tabs[2]).toBe(document.activeElement)
  })

  it('Home / End 跳到首尾可用标签', () => {
    const { getAllByRole } = render(() => (
      <Tabs
        items={[
          { key: 'a', label: 'A', children: 'A 面板' },
          { key: 'b', label: 'B', children: 'B 面板' },
          { key: 'c', label: 'C', children: 'C 面板' },
        ]}
      />
    ))
    const tabs = getAllByRole('tab')

    fireEvent.keyDown(tabs[1], { key: 'End' })
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')

    fireEvent.keyDown(tabs[2], { key: 'Home' })
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
  })

  it('移除当前激活项后回退到首个可用项', () => {
    const [list, setList] = createSignal<TabItem[]>(items)
    const { getAllByRole, getByRole } = render(() => <Tabs items={list()} />)

    expect(getByRole('tabpanel').textContent).toBe('概览面板内容')
    setList([items[1]])

    expect(getAllByRole('tab')).toHaveLength(1)
    expect(getAllByRole('tab')[0].getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tabpanel').textContent).toBe('API 面板内容')
  })

  it('closable 时渲染关闭按钮并触发 onClose', () => {
    const onClose = vi.fn()
    const { container, getAllByRole } = render(() => (
      <Tabs
        items={[...items, { key: 'locked', label: 'Locked', closable: false }]}
        closable
        onClose={onClose}
      />
    ))

    const closeButtons = container.querySelectorAll<HTMLElement>('.ew-tabs__close')
    // tab 自身 closable=false 时不渲染关闭按钮 / No close button when a tab sets closable=false
    expect(closeButtons).toHaveLength(2)

    fireEvent.click(closeButtons[1])
    expect(onClose).toHaveBeenCalledWith('api')
    // 关闭按钮不应顺带切换标签 / The close button must not switch the tab
    expect(getAllByRole('tab')[0].getAttribute('aria-selected')).toBe('true')
  })

  it('点击已激活标签不会重复触发 onChange', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(() => <Tabs items={items} onChange={onChange} />)

    fireEvent.click(getAllByRole('tab')[0])
    expect(onChange).not.toHaveBeenCalled()

    fireEvent.click(getAllByRole('tab')[1])
    expect(onChange).toHaveBeenCalledWith('api')
  })

  it('受控 activeKey 变化只同步状态，不回调 onChange', () => {
    const [active, setActive] = createSignal('overview')
    const onChange = vi.fn()
    const { getAllByRole } = render(() => (
      <Tabs items={items} activeKey={active()} onChange={onChange} />
    ))

    setActive('api')
    expect(getAllByRole('tab')[1].getAttribute('aria-selected')).toBe('true')
    expect(onChange).not.toHaveBeenCalled()

    // 用户交互仍然回调 / User interaction still fires the callback
    fireEvent.click(getAllByRole('tab')[0])
    expect(onChange).toHaveBeenCalledWith('overview')
  })

  it('keepAlive 保留非激活面板的 DOM 与输入状态', () => {
    const { container, getAllByRole } = render(() => (
      <Tabs
        keepAlive
        items={[
          { key: 'form', label: '表单', children: <input class="probe" value="草稿" /> },
          { key: 'other', label: '其它', children: '其它面板' },
        ]}
      />
    ))

    const panels = container.querySelectorAll<HTMLElement>('.ew-tabs__panel')
    expect(panels).toHaveLength(2)
    expect(panels[0].hidden).toBe(false)
    expect(panels[0].getAttribute('tabindex')).toBe('0')
    expect(panels[1].hidden).toBe(true)
    expect(panels[1].getAttribute('tabindex')).toBe('-1')

    fireEvent.click(getAllByRole('tab')[1])

    const next = container.querySelectorAll<HTMLElement>('.ew-tabs__panel')
    expect(next[0].hidden).toBe(true)
    expect(next[1].hidden).toBe(false)
    // 非激活面板不卸载，输入状态得以保留 / Inactive panels stay mounted, so form state survives
    expect(container.querySelector('input.probe')).toBeTruthy()
    // hidden 之外再写内联 display，避免业务侧 .ew-tabs__panel { display: flex } 让隐藏面板重新可见
    // Besides hidden, an inline display keeps consumer .ew-tabs__panel { display: flex } from revealing it
    expect(next[0].style.display).toBe('none')
    expect(next[1].style.display).toBe('')
  })

  it('默认不保留非激活面板，切换后旧面板卸载', () => {
    const { container, getAllByRole } = render(() => (
      <Tabs
        items={[
          { key: 'form', label: '表单', children: <input class="probe" value="草稿" /> },
          { key: 'other', label: '其它', children: '其它面板' },
        ]}
      />
    ))

    expect(container.querySelectorAll('.ew-tabs__panel')).toHaveLength(1)
    fireEvent.click(getAllByRole('tab')[1])
    expect(container.querySelector('input.probe')).toBeNull()
    expect(container.querySelectorAll('.ew-tabs__panel')).toHaveLength(1)
  })

  it('href 标签渲染为原生链接，仍会切换面板', () => {
    const onChange = vi.fn()
    const { getAllByRole, getByRole } = render(() => (
      <Tabs
        onChange={onChange}
        items={[
          { key: 'overview', label: '概览', href: '#overview', children: '概览面板内容' },
          { key: 'api', label: 'API', children: 'API 面板内容' },
        ]}
      />
    ))

    const link = getAllByRole('tab')[0]
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('#overview')

    fireEvent.click(getAllByRole('tab')[1])
    expect(onChange).toHaveBeenCalledWith('api')
    expect(getByRole('tabpanel').textContent).toBe('API 面板内容')
  })

  it('传 onNavigate 时拦截 href 标签的站内跳转，修饰键仍放行', () => {
    const onChange = vi.fn()
    const onNavigate = vi.fn()
    const { getAllByRole } = render(() => (
      <Tabs
        onChange={onChange}
        onNavigate={onNavigate}
        items={[
          { key: 'overview', label: '概览', href: '/overview', children: '概览面板内容' },
          { key: 'api', label: 'API', children: 'API 面板内容' },
        ]}
      />
    ))

    const link = getAllByRole('tab')[0]
    expect(fireEvent.click(link)).toBe(false)
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0].key).toBe('overview')
    expect(onChange).not.toHaveBeenCalled()

    expect(fireEvent.click(link, { metaKey: true })).toBe(true)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('item.icon 渲染在标签文案之前', () => {
    const { getAllByRole } = render(() => (
      <Tabs
        items={[
          {
            key: 'home',
            label: '首页',
            icon: <span class="probe-icon">★</span>,
            children: '首页面板',
          },
          { key: 'api', label: 'API', children: 'API 面板' },
        ]}
      />
    ))

    const tab = getAllByRole('tab')[0]
    const icon = tab.querySelector('.probe-icon')
    expect(icon).toBeTruthy()
    expect(icon?.textContent).toBe('★')
    expect(tab.textContent).toBe('★首页')
  })
})
