import { render } from '@solidjs/testing-library'
import { Space } from './Space'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Space', () => {
  it('渲染子节点并默认使用 md 间距', () => {
    const { getByText, container } = render(() => (
      <Space>
        <span>A</span>
        <span>B</span>
      </Space>
    ))
    expect(getByText('A')).toBeTruthy()
    expect(getByText('B')).toBeTruthy()
    expect(root(container).style.gap).toBe('var(--ew-space-3)')
  })

  it('size 为数字时按像素处理，支持预设尺寸', () => {
    const { container: numeric } = render(() => (
      <Space size={16}>
        <span>A</span>
      </Space>
    ))
    expect(root(numeric).style.gap).toBe('16px')

    const { container: preset } = render(() => (
      <Space size="lg">
        <span>A</span>
      </Space>
    ))
    expect(root(preset).style.gap).toBe('var(--ew-space-5)')
  })

  it('split 在相邻子项之间插入分隔内容', () => {
    const { getAllByText, getByText } = render(() => (
      <Space split="|">
        <span>A</span>
        <span>B</span>
        <span>C</span>
      </Space>
    ))
    expect(getByText('A')).toBeTruthy()
    expect(getAllByText('|')).toHaveLength(2)
  })

  it('split 为 JSX 时同样插入到相邻子项之间', () => {
    const { getAllByText } = render(() => (
      <Space split={<span>分隔</span>}>
        <span>A</span>
        <span>B</span>
        <span>C</span>
      </Space>
    ))
    expect(getAllByText('分隔')).toHaveLength(2)
  })

  it('vertical 排列时默认交叉轴拉伸', () => {
    const { container } = render(() => (
      <Space direction="vertical">
        <span>A</span>
      </Space>
    ))
    const el = root(container)
    expect(el.style.alignItems).toBe('stretch')
    expect(el.className).toContain('vertical')
  })
})
