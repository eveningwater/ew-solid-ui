import { fireEvent, render } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { ProCard } from './ProCard'

describe('ProCard', () => {
  it('渲染标题、副标题、头像与内容', () => {
    const { getByText } = render(() => (
      <ProCard title="Project" subtitle="Subtitle" avatar={<span>AV</span>}>
        <span>Body</span>
      </ProCard>
    ))
    expect(getByText('Project')).toBeTruthy()
    expect(getByText('Subtitle')).toBeTruthy()
    expect(getByText('AV')).toBeTruthy()
    expect(getByText('Body')).toBeTruthy()
  })

  it('标签页可切换并回调 onTabChange', () => {
    const onTabChange = vi.fn()
    const { container } = render(() => (
      <ProCard
        title="Tabs"
        tabs={[
          { key: 'a', label: 'Tab A' },
          { key: 'b', label: 'Tab B' },
        ]}
        onTabChange={onTabChange}
      >
        body
      </ProCard>
    ))
    const tabs = container.querySelectorAll('.ew-pro-card__tab')
    expect(tabs).toHaveLength(2)
    fireEvent.click(tabs[1]!.querySelector('button')!)
    expect(onTabChange).toHaveBeenCalledWith('b')
    expect(tabs[1]!.classList.contains('is-active')).toBe(true)
  })

  it('折叠后隐藏内容', () => {
    const onCollapse = vi.fn()
    const { container, queryByText } = render(() => (
      <ProCard title="Collapse" collapsible onCollapse={onCollapse}>
        collapsible body
      </ProCard>
    ))
    expect(queryByText('collapsible body')).toBeTruthy()
    fireEvent.click(container.querySelector('.ew-pro-card__header-extra button')!)
    expect(onCollapse).toHaveBeenCalledWith(true)
    expect(queryByText('collapsible body')).toBeNull()
  })

  it('操作区渲染按钮并触发 onClick', () => {
    const onClick = vi.fn()
    const { getByText } = render(() => (
      <ProCard actions={[{ key: 'view', label: 'View', onClick }]}>body</ProCard>
    ))
    fireEvent.click(getByText('View'))
    expect(onClick).toHaveBeenCalled()
  })

  it('loading 用骨架屏替代内容，ghost 追加修饰类', () => {
    const { container, queryByText } = render(() => (
      <ProCard ghost loading>
        real content
      </ProCard>
    ))
    expect(queryByText('real content')).toBeNull()
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
    expect(container.querySelector('.ew-pro-card--ghost')).toBeTruthy()
  })
})
