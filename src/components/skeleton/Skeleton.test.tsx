import { render } from '@solidjs/testing-library'
import { Skeleton } from './Skeleton'

const blocks = (container: HTMLElement) => container.querySelectorAll('span')

describe('Skeleton', () => {
  it('默认展示标题与三行占位', () => {
    const { container } = render(() => <Skeleton />)
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
    // 标题 1 + 段落 3
    expect(blocks(container)).toHaveLength(4)
  })

  it('rows 控制段落行数，title 为 false 时不渲染标题', () => {
    const { container } = render(() => <Skeleton rows={5} title={false} />)
    expect(blocks(container)).toHaveLength(5)
  })

  it('avatar 为 true 时增加头像占位', () => {
    const { container } = render(() => <Skeleton avatar rows={2} />)
    expect(blocks(container)).toHaveLength(4)
  })

  it('loading 为 false 时渲染 children', () => {
    const { getByText, container } = render(() => (
      <Skeleton loading={false}>
        <span>已加载内容</span>
      </Skeleton>
    ))
    expect(getByText('已加载内容')).toBeTruthy()
    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
  })
})
