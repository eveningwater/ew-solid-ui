import { render } from '@solidjs/testing-library'
import { Masonry, type MasonryLayoutItem } from './Masonry'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement
const itemsOf = (container: HTMLElement) =>
  Array.from(root(container).querySelectorAll<HTMLElement>('.ew-masonry__item'))

describe('Masonry', () => {
  it('渲染全部 items（兼容直接传 JSX）', () => {
    const { getByText, container } = render(() => (
      <Masonry items={[<span>卡片一</span>, <span>卡片二</span>, <span>卡片三</span>]} />
    ))
    expect(getByText('卡片一')).toBeTruthy()
    expect(getByText('卡片二')).toBeTruthy()
    expect(getByText('卡片三')).toBeTruthy()
    expect(root(container).childElementCount).toBe(3)
  })

  it('按最短列排布，并写入列宽变量与总高度', () => {
    const items = [0, 1, 2, 3].map(index => ({ key: index, height: 100, data: index }))
    const { container } = render(() => <Masonry items={items} columns={2} gutter={10} />)
    const el = root(container)

    expect(el.style.getPropertyValue('--ew-masonry-item-width')).toBe('calc((100% + 10px) / 2)')
    expect(el.style.getPropertyValue('height')).toBe('210px')

    const cards = itemsOf(container)
    expect(cards.map(card => card.style.getPropertyValue('top'))).toEqual([
      '0px',
      '0px',
      '110px',
      '110px',
    ])
    expect(cards.map(card => card.style.getPropertyValue('inset-inline-start'))).toEqual([
      'calc(var(--ew-masonry-item-width) * 0)',
      'calc(var(--ew-masonry-item-width) * 1)',
      'calc(var(--ew-masonry-item-width) * 0)',
      'calc(var(--ew-masonry-item-width) * 1)',
    ])
  })

  it('gutter 支持 [水平, 垂直] 与旧版 gap', () => {
    const items = [0, 1].map(index => ({ key: index, height: 40, data: index }))
    const { container: containerA } = render(() => (
      <Masonry items={items} columns={2} gutter={[8, 16]} />
    ))
    expect(root(containerA).style.getPropertyValue('height')).toBe('40px')
    expect(root(containerA).style.getPropertyValue('--ew-masonry-item-width')).toBe(
      'calc((100% + 8px) / 2)',
    )

    const { container: containerB } = render(() => (
      <Masonry items={items} columns={2} gap={12} />
    ))
    expect(root(containerB).style.getPropertyValue('--ew-masonry-item-width')).toBe(
      'calc((100% + 12px) / 2)',
    )
  })

  it('item.column 可固定所在列', () => {
    const items = [
      { key: 'a', height: 30, data: 1 },
      { key: 'b', height: 50, data: 2, column: 1 },
    ]
    const { container } = render(() => <Masonry items={items} columns={3} />)
    const cards = itemsOf(container)
    expect(cards[1].style.getPropertyValue('inset-inline-start')).toBe(
      'calc(var(--ew-masonry-item-width) * 1)',
    )
    expect(cards[1].style.getPropertyValue('top')).toBe('0px')
  })

  it('itemRender 接收 data / index / column，children 优先', () => {
    const { getByText } = render(() => (
      <Masonry
        columns={2}
        items={[
          { key: 1, height: 20, data: { label: '自定义' } },
          { key: 2, height: 20, data: { label: '忽略' }, children: <span>直接内容</span> },
        ]}
        itemRender={({ data, index, column }) => (
          <span>{`${data?.label}-${index}-${column}`}</span>
        )}
      />
    ))

    expect(getByText('自定义-0-0')).toBeTruthy()
    expect(getByText('直接内容')).toBeTruthy()
  })

  it('onLayoutChange 回传每项的列号', () => {
    const layout: MasonryLayoutItem<number>[][] = []
    const items = [
      { key: 'a', height: 50, data: 1 },
      { key: 'b', height: 80, data: 2 },
      { key: 'c', height: 60, data: 3 },
    ]
    render(() => (
      <Masonry items={items} columns={2} onLayoutChange={next => layout.push(next)} />
    ))

    expect(layout.length).toBeGreaterThan(0)
    expect(layout.at(-1)!.map(item => [item.key, item.column])).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 0],
    ])
  })

  it('classNames 与 styles 作用于根与子项', () => {
    const { container } = render(() => (
      <Masonry
        items={[{ key: 1, height: 20, children: <span>卡片</span> }]}
        classNames={{ root: 'custom-root', item: 'custom-item' }}
        styles={{ root: { 'padding-top': '4px' }, item: { background: 'red' } }}
      />
    ))
    const el = root(container)
    expect(el.classList.contains('custom-root')).toBe(true)
    expect(el.style.getPropertyValue('padding-top')).toBe('4px')
    const item = itemsOf(container)[0]
    expect(item.classList.contains('custom-item')).toBe(true)
    expect(item.style.getPropertyValue('background')).toBe('red')
  })

  it('items 为空时不渲染任何卡片且高度为 0', () => {
    const { container } = render(() => <Masonry items={[]} />)
    expect(root(container).childElementCount).toBe(0)
    expect(root(container).style.getPropertyValue('height')).toBe('0px')
  })
})