import { render } from '@solidjs/testing-library'
import { Col, Row } from './Grid'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Grid', () => {
  it('Row 渲染子节点并默认换行', () => {
    const { getByText, container } = render(() => (
      <Row>
        <Col span={12}>
          <span>左栏</span>
        </Col>
        <Col span={12}>
          <span>右栏</span>
        </Col>
      </Row>
    ))
    expect(getByText('左栏')).toBeTruthy()
    expect(getByText('右栏')).toBeTruthy()
    expect(root(container).style.flexWrap).toBe('wrap')
  })

  it('wrap 为 false 时不换行，align / justify 生效', () => {
    const { container } = render(() => (
      <Row wrap={false} align="middle" justify="space-between">
        <Col>内容</Col>
      </Row>
    ))
    const el = root(container)
    expect(el.style.flexWrap).toBe('nowrap')
    expect(el.style.alignItems).toBe('center')
    expect(el.style.justifyContent).toBe('space-between')
  })

  it('Col 的 span / offset / 断点属性通过 CSS 变量与 data 属性表达', () => {
    const { container } = render(() => (
      <Col span={8} offset={4} md={{ span: 12, offset: 0 }}>
        内容
      </Col>
    ))
    const el = root(container)
    expect(el.style.getPropertyValue('--ew-col-span')).toBe('8')
    expect(el.style.getPropertyValue('--ew-col-offset')).toBe('4')
    expect(el.hasAttribute('data-md')).toBe(true)
    expect(el.style.getPropertyValue('--ew-col-md-span')).toBe('12')
    expect(el.hasAttribute('data-xs')).toBe(false)
  })

  it('templateColumns 直通 CSS Grid，不再使用栅格负边距', () => {
    const { container } = render(() => (
      <Row templateColumns="repeat(auto-fit, minmax(230px, 1fr))" templateGap={20}>
        <div>A</div>
        <div>B</div>
      </Row>
    ))
    const el = root(container)

    expect(el.style.display).toBe('grid')
    expect(el.style.gridTemplateColumns).toBe('repeat(auto-fit, minmax(230px, 1fr))')
    expect(el.style.gap).toBe('20px')
    expect(el.style.marginLeft).toBe('')
    expect(el.style.marginRight).toBe('')
    expect(el.style.flexWrap).toBe('')
  })
})
