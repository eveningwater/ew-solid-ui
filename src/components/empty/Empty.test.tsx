import { render } from '@solidjs/testing-library'
import { Empty } from './Empty'

describe('Empty', () => {
  it('默认渲染内置插图与空状态文案', () => {
    const { getByText, container } = render(() => <Empty />)
    expect(getByText('暂无数据')).toBeTruthy()
    expect(container.querySelector('svg')).toBeTruthy()
  })

  it('支持自定义描述与插图', () => {
    const { getByText, container } = render(() => (
      <Empty description="没有匹配的歌曲" image={<span>插图</span>} />
    ))
    expect(getByText('没有匹配的歌曲')).toBeTruthy()
    expect(getByText('插图')).toBeTruthy()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('children 渲染为底部操作区', () => {
    const { getByText } = render(() => (
      <Empty>
        <button type="button">新建</button>
      </Empty>
    ))
    expect(getByText('新建')).toBeTruthy()
  })

  it('align="start" 时追加左对齐类', () => {
    const { container } = render(() => <Empty align="start" size="sm" description="暂无内容" />)
    const root = container.querySelector('.ew-empty') as HTMLElement
    expect(root.className).toContain('ew-empty--start')
    expect(root.className).toContain('ew-empty--sm')
  })
})
