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
})
