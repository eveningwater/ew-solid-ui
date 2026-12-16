import { fireEvent, render } from '@solidjs/testing-library'
import { Breadcrumb } from './Breadcrumb'

const items = [
  { title: '首页', href: '/' },
  { title: '组件', href: '/components' },
  { title: '面包屑' },
]

describe('Breadcrumb', () => {
  it('渲染全部条目并标记最后一项为当前页', () => {
    const { getByText, getAllByRole } = render(() => <Breadcrumb items={items} />)
    expect(getByText('首页')).toBeTruthy()
    expect(getByText('面包屑')).toBeTruthy()
    const current = getByText('面包屑')
    expect(current.getAttribute('aria-current')).toBe('page')
    expect(getAllByRole('listitem')).toHaveLength(3)
  })

  it('默认分隔符数量为条目数减一，支持自定义分隔符', () => {
    const { getAllByText } = render(() => <Breadcrumb items={items} separator=">" />)
    expect(getAllByText('>')).toHaveLength(2)
  })

  it('有 href 的条目渲染为链接，点击触发 onClick', () => {
    const onClick = vi.fn()
    const { getByText } = render(() => (
      <Breadcrumb items={[{ title: '文档', href: '/docs', onClick }, { title: '详情' }]} />
    ))
    const link = getByText('文档').closest('a') as HTMLAnchorElement
    expect(link).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/docs')
    fireEvent.click(link)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('支持自定义无障碍名称', () => {
    const { getByRole } = render(() => (
      <Breadcrumb items={[{ title: '首页' }]} ariaLabel="当前位置" />
    ))
    expect(getByRole('navigation', { name: '当前位置' })).toBeTruthy()
  })

  it('传 onNavigate 时拦截站内跳转，修饰键与中键仍放行', () => {
    const onNavigate = vi.fn()
    const { getByText } = render(() => <Breadcrumb items={items} onNavigate={onNavigate} />)
    const link = getByText('组件').closest('a') as HTMLAnchorElement

    expect(fireEvent.click(link)).toBe(false)
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0].title).toBe('组件')

    expect(fireEvent.click(link, { metaKey: true })).toBe(true)
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true)
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('未传 onNavigate 时链接保持浏览器默认跳转', () => {
    const { getByText } = render(() => <Breadcrumb items={items} />)
    const link = getByText('组件').closest('a') as HTMLAnchorElement

    expect(fireEvent.click(link)).toBe(true)
  })

  it('target 指向其它窗口的链接不拦截', () => {
    const onNavigate = vi.fn()
    const { getByText } = render(() => (
      <Breadcrumb
        onNavigate={onNavigate}
        items={[{ title: '首页', href: '#/', target: '_blank' }, { title: '当前页' }]}
      />
    ))
    const link = getByText('首页').closest('a') as HTMLAnchorElement

    expect(fireEvent.click(link)).toBe(true)
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
