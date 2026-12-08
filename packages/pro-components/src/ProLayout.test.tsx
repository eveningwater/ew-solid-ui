import { fireEvent, render } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { ProLayout } from './ProLayout'

describe('ProLayout', () => {
  it('渲染品牌区、菜单、面包屑、内容与页脚', () => {
    const { getAllByText, getByText } = render(() => (
      <ProLayout
        title="ew-solid"
        logo={<span>L</span>}
        navItems={[
          { key: 'dashboard', label: 'Dashboard' },
          { key: 'settings', label: 'Settings' },
        ]}
        breadcrumb={[{ title: 'Workspace' }, { title: 'Dashboard' }]}
        footer="Footer text"
      >
        <span>Page content</span>
      </ProLayout>
    ))
    expect(getByText('ew-solid')).toBeTruthy()
    expect(getByText('L')).toBeTruthy()
    expect(getAllByText('Dashboard')).toHaveLength(2)
    expect(getByText('Workspace')).toBeTruthy()
    expect(getByText('Page content')).toBeTruthy()
    expect(getByText('Footer text')).toBeTruthy()
  })

  it('点击菜单回调 onNavigate', () => {
    const onNavigate = vi.fn()
    const { getByText } = render(() => (
      <ProLayout
        navItems={[{ key: 'settings', label: 'Settings' }]}
        onNavigate={onNavigate}
      />
    ))
    fireEvent.click(getByText('Settings'))
    expect(onNavigate).toHaveBeenCalledWith('settings')
  })

  it('无面包屑时回退到标题，headerExtra 渲染在顶栏', () => {
    const { container, getByText } = render(() => (
      <ProLayout
        title="Fallback"
        navItems={[]}
        headerExtra={<span>Extra action</span>}
      >
        content
      </ProLayout>
    ))
    expect(container.querySelector('.ew-pro-layout__header-title')?.textContent).toBe('Fallback')
    expect(getByText('Extra action')).toBeTruthy()
  })

  it('深色侧栏追加修饰类', () => {
    const { container } = render(() => (
      <ProLayout title="Dark" siderTheme="dark" navItems={[]} />
    ))
    expect(container.querySelector('.ew-pro-layout--dark-sider')).toBeTruthy()
    expect(container.querySelector('.ew-layout__sider--dark')).toBeTruthy()
  })

  it('contentBare / contentClass / contentStyle 透传到内容区', () => {
    const { container } = render(() => (
      <ProLayout
        title="Bare"
        navItems={[]}
        contentBare
        contentClass="page-body"
        contentStyle={{ 'padding-top': '24px' }}
      >
        content
      </ProLayout>
    ))
    const content = container.querySelector('.ew-pro-layout__content') as HTMLElement
    expect(content.classList.contains('ew-layout__content--bare')).toBe(true)
    expect(content.classList.contains('page-body')).toBe(true)
    expect(content.style.paddingTop).toBe('24px')
  })
})
