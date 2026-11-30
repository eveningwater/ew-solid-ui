import { render } from '@solidjs/testing-library'
import { Flex } from './Flex'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Flex', () => {
  it('默认横向排列并渲染子节点', () => {
    const { getByText, container } = render(() => (
      <Flex>
        <span>A</span>
        <span>B</span>
      </Flex>
    ))
    expect(getByText('A')).toBeTruthy()
    expect(root(container).style.display).toBe('flex')
    expect(root(container).style.flexDirection).toBe('row')
  })

  it('vertical / wrap / gap / align / justify 生效', () => {
    const { container } = render(() => (
      <Flex vertical wrap gap={12} align="center" justify="between">
        <span>A</span>
      </Flex>
    ))
    const el = root(container)
    expect(el.style.flexDirection).toBe('column')
    expect(el.style.flexWrap).toBe('wrap')
    expect(el.style.gap).toBe('12px')
    expect(el.style.alignItems).toBe('center')
    expect(el.style.justifyContent).toBe('space-between')
  })

  it('inline 时使用 inline-flex', () => {
    const { container } = render(() => <Flex inline>内容</Flex>)
    expect(root(container).style.display).toBe('inline-flex')
  })
})
