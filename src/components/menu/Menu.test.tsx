import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Menu, type MenuItem } from './Menu'

const items: MenuItem[] = [
  { key: 'home', label: '首页' },
  {
    key: 'content',
    label: '内容管理',
    children: [{ key: 'posts', label: '文章' }],
  },
  { key: 'archive', label: '归档', disabled: true },
]

describe('Menu', () => {
  it('渲染 role=menu 与所有菜单项', () => {
    const { getByRole, getAllByRole } = render(() => <Menu items={items} />)

    expect(getByRole('menu')).toBeTruthy()
    expect(getAllByRole('menuitem')).toHaveLength(3)
  })

  it('点击叶子项触发 onSelect', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => <Menu items={items} onSelect={onSelect} />)

    fireEvent.click(getByRole('menuitem', { name: '首页' }))

    expect(onSelect).toHaveBeenCalledWith('home')
  })

  it('选中项写入 aria-current，可自定义或关闭', () => {
    const { getByRole } = render(() => <Menu items={items} selectedKey="home" />)
    expect(getByRole('menuitem', { name: '首页' }).getAttribute('aria-current')).toBe('page')

    const stepped = render(() => <Menu items={items} selectedKey="home" ariaCurrent="step" />)
    expect(stepped.getByRole('menuitem', { name: '首页' }).getAttribute('aria-current')).toBe('step')

    const off = render(() => <Menu items={items} selectedKey="home" ariaCurrent={false} />)
    expect(off.getByRole('menuitem', { name: '首页' }).getAttribute('aria-current')).toBeNull()
  })

  it('父项不写 aria-current', () => {
    const { getByRole } = render(() => <Menu items={items} selectedKey="content" />)
    fireEvent.click(getByRole('menuitem', { name: '内容管理' }))
    expect(getByRole('menuitem', { name: '内容管理' }).getAttribute('aria-current')).toBeNull()
  })

  it('点击父项展开子菜单', () => {
    const { getByRole, queryByRole } = render(() => <Menu items={items} />)

    expect(queryByRole('menuitem', { name: '文章' })).toBeNull()

    fireEvent.click(getByRole('menuitem', { name: '内容管理' }))

    const parent = getByRole('menuitem', { name: '内容管理' })
    expect(parent.getAttribute('aria-expanded')).toBe('true')
    expect(getByRole('menuitem', { name: '文章' })).toBeTruthy()
  })

  it('horizontal 模式只渲染顶层菜单项且禁用项不可用', () => {
    const { getAllByRole, getByRole } = render(() => <Menu mode="horizontal" items={items} />)

    expect(getAllByRole('menuitem')).toHaveLength(3)
    expect(getByRole('menuitem', { name: '归档' })).toHaveProperty('disabled', true)
  })

  it('href 项渲染为原生链接，ariaLabel 可配置', () => {
    const { getByRole } = render(() => (
      <Menu
        ariaLabel="主导航"
        items={[
          { key: 'home', label: '首页', href: '/home' },
          { key: 'logout', label: '退出登录' },
        ]}
      />
    ))

    const link = getByRole('menuitem', { name: '首页' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/home')
    expect(getByRole('navigation').getAttribute('aria-label')).toBe('主导航')
    expect(getByRole('menuitem', { name: '退出登录' }).tagName).toBe('BUTTON')
  })

  it('传 onNavigate 时拦截 href 导航，修饰键仍放行', () => {
    const onNavigate = vi.fn()
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <Menu
        items={[
          { key: 'home', label: '首页', href: '/home' },
          { key: 'about', label: '关于' },
        ]}
        onNavigate={onNavigate}
        onSelect={onSelect}
      />
    ))
    const link = getByRole('menuitem', { name: '首页' })

    // fireEvent 返回 false 表示默认行为被阻止 / fireEvent returns false when the default action is prevented
    expect(fireEvent.click(link)).toBe(false)
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0].key).toBe('home')
    // 跳转交给业务路由，组件不再自行切换选中项 / Routing belongs to the consumer, so the component no longer switches selection
    expect(onSelect).not.toHaveBeenCalled()

    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true)
    expect(fireEvent.click(link, { metaKey: true })).toBe(true)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('currentPath 自动匹配选中项并按最长 href 优先', () => {
    const { getByRole } = render(() => (
      <Menu
        currentPath="/docs/api/hooks?tab=1"
        items={[
          { key: 'docs', label: '文档', href: '/docs' },
          { key: 'api', label: 'API', href: '/docs/api' },
          { key: 'other', label: '其它', href: '/other' },
        ]}
      />
    ))

    expect(getByRole('menuitem', { name: 'API' }).getAttribute('aria-current')).toBe('page')
    expect(getByRole('menuitem', { name: '文档' }).getAttribute('aria-current')).toBeNull()
    expect(getByRole('menuitem', { name: '其它' }).getAttribute('aria-current')).toBeNull()
  })

  it('matchPath 可接管路径匹配，selectedKey 优先级最高', () => {
    const matchPath = vi.fn(
      (item: MenuItem, path: string) => item.key === 'home' && path === '/anywhere',
    )
    const byPath = render(() => (
      <Menu
        currentPath="/anywhere"
        matchPath={matchPath}
        items={[
          { key: 'home', label: '首页', href: '/home' },
          { key: 'about', label: '关于', href: '/about' },
        ]}
      />
    ))
    expect(byPath.getByRole('menuitem', { name: '首页' }).getAttribute('aria-current')).toBe('page')
    expect(matchPath).toHaveBeenCalled()

    const controlled = render(() => (
      <Menu
        selectedKey="about"
        currentPath="/anywhere"
        matchPath={matchPath}
        items={[
          { key: 'home', label: '首页', href: '/home' },
          { key: 'about', label: '关于', href: '/about' },
        ]}
      />
    ))
    expect(controlled.getByRole('menuitem', { name: '关于' }).getAttribute('aria-current')).toBe(
      'page',
    )
  })

  it('href 带 query 时仍能匹配 currentPath', () => {
    const { getByRole } = render(() => (
      <Menu
        currentPath="/docs?tab=api"
        items={[{ key: 'docs', label: '文档', href: '/docs?tab=api' }]}
      />
    ))

    expect(getByRole('menuitem', { name: '文档' }).getAttribute('aria-current')).toBe('page')
  })

  it('target 指向其它窗口的项不拦截', () => {
    const onNavigate = vi.fn()
    const { getByRole } = render(() => (
      <Menu
        onNavigate={onNavigate}
        items={[{ key: 'out', label: '外链', href: 'https://example.com', target: '_blank' }]}
      />
    ))

    expect(fireEvent.click(getByRole('menuitem', { name: '外链' }))).toBe(true)
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('同时带 href 与子菜单的父项仍然只切换展开', () => {
    const onNavigate = vi.fn()
    const { getByRole, queryByText } = render(() => (
      <Menu
        onNavigate={onNavigate}
        items={[
          {
            key: 'more',
            label: '更多',
            href: '/more',
            children: [{ key: 'child', label: '子项' }],
          },
        ]}
      />
    ))

    expect(queryByText('子项')).toBeNull()
    // 父项仍要取消默认导航，否则浏览器会离开当前页 / The parent must still cancel the default navigation
    expect(fireEvent.click(getByRole('menuitem', { name: '更多' }))).toBe(false)
    expect(onNavigate).not.toHaveBeenCalled()
    expect(queryByText('子项')).toBeTruthy()
  })

  it('未传 onNavigate 时父项普通点击不拦截导航', () => {
    const { getByRole } = render(() => (
      <Menu
        items={[
          { key: 'more', label: '更多', href: '/more', children: [{ key: 'child', label: '子项' }] },
        ]}
      />
    ))

    expect(fireEvent.click(getByRole('menuitem', { name: '更多' }))).toBe(true)
  })
})
