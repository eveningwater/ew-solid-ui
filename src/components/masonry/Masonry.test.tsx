import { render } from '@solidjs/testing-library'
import { Masonry } from './Masonry'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Masonry', () => {
  it('渲染全部 items', () => {
    const { getByText, container } = render(() => (
      <Masonry items={[<span>卡片一</span>, <span>卡片二</span>, <span>卡片三</span>]} />
    ))
    expect(getByText('卡片一')).toBeTruthy()
    expect(getByText('卡片二')).toBeTruthy()
    expect(getByText('卡片三')).toBeTruthy()
    expect(root(container).childElementCount).toBe(3)
  })

  it('columns 与 gap 生效', () => {
    const { container } = render(() => (
      <Masonry items={[<span>卡片</span>]} columns={4} gap={10} />
    ))
    const el = root(container)
    expect(el.style.columnCount).toBe('4')
    expect(el.style.columnGap).toBe('10px')
  })

  it('columns / gap 使用默认值', () => {
    const { container } = render(() => <Masonry items={[<span>卡片</span>]} />)
    const el = root(container)
    expect(el.style.columnCount).toBe('3')
    expect(el.style.columnGap).toBe('12px')
  })

  it('items 为空时不渲染任何卡片', () => {
    const { container } = render(() => <Masonry items={[]} />)
    expect(root(container).childElementCount).toBe(0)
  })
})
