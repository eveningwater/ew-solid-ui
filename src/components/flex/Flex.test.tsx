import { render, fireEvent } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { vi } from 'vitest'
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

  it('透传 ref / onClick / style / aria 属性', () => {
    const onClick = vi.fn()
    let el: HTMLDivElement | undefined
    const { container } = render(() => (
      <Flex
        ref={node => (el = node)}
        onClick={onClick}
        style={{ background: 'red' }}
        aria-label="弹性容器"
      >
        <span>A</span>
      </Flex>
    ))
    const node = root(container)
    expect(el).toBe(node)
    fireEvent.click(node)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(node.style.display).toBe('flex')
    expect(node.style.background).toBe('red')
    expect(node.getAttribute('aria-label')).toBe('弹性容器')
  })

  it('字符串 style 与内置布局样式合并', () => {
    const { container } = render(() => <Flex vertical style="background: red; gap: 4px;">内容</Flex>)
    const el = root(container)
    expect(el.style.display).toBe('flex')
    expect(el.style.flexDirection).toBe('column')
    expect(el.style.background).toBe('red')
    expect(el.style.gap).toBe('4px')
  })

  it('hidden 真正隐藏，显式 undefined 的样式不覆盖内置布局', () => {
    const [isHidden, setIsHidden] = createSignal(true)
    const { container } = render(() => (
      <Flex hidden={isHidden()} style={{ gap: '8px', display: undefined }}>
        内容
      </Flex>
    ))
    const el = root(container)

    expect(el.style.display).toBe('none')
    expect(el.hasAttribute('hidden')).toBe(true)

    setIsHidden(false)
    expect(el.style.display).toBe('flex')
    expect(el.hasAttribute('hidden')).toBe(false)
    expect(el.style.gap).toBe('8px')
  })
})
