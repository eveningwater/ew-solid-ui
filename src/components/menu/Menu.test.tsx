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
})
