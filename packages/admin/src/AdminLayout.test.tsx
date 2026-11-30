import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { AdminLayout } from './AdminLayout'

describe('AdminLayout', () => {
  it('渲染品牌、菜单、页签、用户与内容', () => {
    const { getByText, getAllByRole, container } = render(() => (
      <AdminLayout
        title="运营后台"
        navItems={[{ key: 'dashboard', label: '仪表盘' }]}
        selectedKey="dashboard"
        user={{ name: '管理员' }}
        tabs={[
          { key: 'dashboard', label: '仪表盘', closable: false },
          { key: 'users', label: '用户管理' },
        ]}
        activeTabKey="users"
      >
        <div>页面内容</div>
      </AdminLayout>
    ))

    expect(getAllByRole('tab')).toHaveLength(2)
    expect(getByText('页面内容')).toBeTruthy()
    expect(getByText('管理员')).toBeTruthy()
    expect(container.querySelector('.ew-admin-layout__tabs')).toBeTruthy()
    // 只有可关闭的页签渲染关闭按钮
    expect(container.querySelectorAll('.ew-tabs__close')).toHaveLength(1)
  })

  it('切换页签与关闭页签回调', () => {
    const onTabChange = vi.fn()
    const onTabClose = vi.fn()
    const { getAllByRole, container } = render(() => (
      <AdminLayout
        navItems={[]}
        tabs={[
          { key: 'dashboard', label: '仪表盘', closable: false },
          { key: 'users', label: '用户管理' },
        ]}
        activeTabKey="dashboard"
        onTabChange={onTabChange}
        onTabClose={onTabClose}
      />
    ))

    fireEvent.click(getAllByRole('tab')[1])
    expect(onTabChange).toHaveBeenCalledWith('users')

    const close = container.querySelector('.ew-tabs__close') as HTMLElement
    fireEvent.click(close)
    expect(onTabClose).toHaveBeenCalledWith('users')
  })

  it('用户下拉透传操作 key', async () => {
    const onUserAction = vi.fn()
    const { getByText } = render(() => (
      <AdminLayout navItems={[]} user={{ name: '管理员' }} onUserAction={onUserAction} />
    ))

    fireEvent.click(getByText('管理员'))
    await waitFor(() => expect(screen.getByText('退出登录')).toBeTruthy())
    fireEvent.click(screen.getByText('退出登录'))
    expect(onUserAction).toHaveBeenCalledWith('signOut')
  })
})
