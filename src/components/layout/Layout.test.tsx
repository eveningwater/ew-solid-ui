import { fireEvent, render } from '@solidjs/testing-library'
import { Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutSider } from './Layout'

describe('Layout', () => {
  it('Layout / Header / Content / Footer 渲染为对应语义标签', () => {
    const { getByText, container } = render(() => (
      <Layout>
        <LayoutHeader>页头</LayoutHeader>
        <LayoutContent>内容区</LayoutContent>
        <LayoutFooter>页脚</LayoutFooter>
      </Layout>
    ))
    expect(getByText('页头').tagName).toBe('HEADER')
    expect(getByText('内容区').tagName).toBe('MAIN')
    expect(getByText('页脚').tagName).toBe('FOOTER')
    expect(container.querySelector('header')).toBeTruthy()
  })

  it('Layout 系列组件的 ref 指向各自根节点', () => {
    const refs: Record<string, HTMLElement | undefined> = {}
    const { container } = render(() => (
      <Layout ref={el => (refs.layout = el)}>
        <LayoutHeader ref={el => (refs.header = el)}>页头</LayoutHeader>
        <LayoutSider ref={el => (refs.sider = el)}>侧栏</LayoutSider>
        <LayoutContent ref={el => (refs.content = el)}>内容区</LayoutContent>
        <LayoutFooter ref={el => (refs.footer = el)}>页脚</LayoutFooter>
      </Layout>
    ))

    expect(refs.layout).toBe(container.firstElementChild)
    expect(refs.header?.tagName).toBe('HEADER')
    expect(refs.sider?.tagName).toBe('ASIDE')
    expect(refs.content?.tagName).toBe('MAIN')
    expect(refs.footer?.tagName).toBe('FOOTER')
  })

  it('hasSider 时布局容器标记为含侧栏', () => {
    const { container } = render(() => (
      <Layout hasSider>
        <LayoutSider>侧栏</LayoutSider>
        <LayoutContent>内容区</LayoutContent>
      </Layout>
    ))
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('has-sider')
    expect(container.querySelector('aside')).toBeTruthy()
  })

  it('可折叠侧栏默认展开，点击后收起并回调 onCollapse', () => {
    const onCollapse = vi.fn()
    const { getByRole, container } = render(() => (
      <LayoutSider collapsible collapsedWidth={64} onCollapse={onCollapse}>
        侧栏内容
      </LayoutSider>
    ))
    const aside = container.querySelector('aside') as HTMLElement
    expect(aside.style.width).toBe('var(--ew-layout-sider-width)')

    fireEvent.click(getByRole('button', { name: '收起侧栏' }))
    expect(onCollapse).toHaveBeenCalledWith(true)
    expect(aside.style.width).toBe('64px')
    expect(getByRole('button', { name: '展开侧栏' })).toBeTruthy()
  })

  it('受控 collapsed 时使用外部状态', () => {
    const { getByRole, container } = render(() => (
      <LayoutSider collapsible collapsed width={200}>
        侧栏内容
      </LayoutSider>
    ))
    const aside = container.querySelector('aside') as HTMLElement
    expect(aside.style.width).toBe('64px')
    expect(getByRole('button', { name: '展开侧栏' })).toBeTruthy()
  })

  it('Sider 支持自定义宽度与深色主题', () => {
    const { container, getByText } = render(() => (
      <LayoutSider width={240} theme="dark">
        侧栏内容
      </LayoutSider>
    ))
    expect(getByText('侧栏内容')).toBeTruthy()
    const aside = container.querySelector('aside') as HTMLElement
    expect(aside.style.width).toBe('240px')
    expect(aside.className).toContain('dark')
  })

  it('role 透传到各层原生地标元素', () => {
    const { container } = render(() => (
      <Layout role="application">
        <LayoutHeader role="banner">页头</LayoutHeader>
        <LayoutSider role="navigation">侧栏</LayoutSider>
        <LayoutContent role="region">内容区</LayoutContent>
        <LayoutFooter role="contentinfo">页脚</LayoutFooter>
      </Layout>
    ))
    expect(container.firstElementChild?.getAttribute('role')).toBe('application')
    expect(container.querySelector('header')?.getAttribute('role')).toBe('banner')
    expect(container.querySelector('aside')?.getAttribute('role')).toBe('navigation')
    expect(container.querySelector('main')?.getAttribute('role')).toBe('region')
    expect(container.querySelector('footer')?.getAttribute('role')).toBe('contentinfo')
  })

  it('Header 透传原生属性与事件，可整块点击', () => {
    const onClick = vi.fn()
    const { container } = render(() => (
      <Layout>
        <LayoutHeader
          class="seller-header"
          onClick={onClick}
          aria-label="商家页头"
          tabindex={0}
        >
          页头
        </LayoutHeader>
      </Layout>
    ))

    const header = container.querySelector('header') as HTMLElement
    expect(header.className).toContain('seller-header')
    expect(header.getAttribute('aria-label')).toBe('商家页头')
    expect(header.getAttribute('tabindex')).toBe('0')

    fireEvent.click(header)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('bare 去掉各层默认框架', () => {
    const { container } = render(() => (
      <Layout>
        <LayoutHeader bare>页头</LayoutHeader>
        <LayoutSider bare>侧栏</LayoutSider>
        <LayoutContent bare>内容区</LayoutContent>
        <LayoutFooter bare>页脚</LayoutFooter>
      </Layout>
    ))

    expect(container.querySelector('.ew-layout__header--bare')).toBeTruthy()
    expect(container.querySelector('.ew-layout__sider--bare')).toBeTruthy()
    expect(container.querySelector('.ew-layout__content--bare')).toBeTruthy()
    expect(container.querySelector('.ew-layout__footer--bare')).toBeTruthy()
    // bare 侧栏不再包一层 body / A bare sider no longer wraps its children in the body element
    expect(container.querySelector('.ew-layout__sider-body')).toBeNull()
  })
})
