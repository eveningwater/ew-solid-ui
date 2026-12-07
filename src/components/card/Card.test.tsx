import { render } from '@solidjs/testing-library'
import { Card } from './Card'

describe('Card', () => {
  it('渲染标题、额外操作与内容', () => {
    const { getByText } = render(() => (
      <Card title="卡片标题" extra={<span>更多</span>}>
        <span>卡片内容</span>
      </Card>
    ))
    expect(getByText('卡片标题')).toBeTruthy()
    expect(getByText('更多')).toBeTruthy()
    expect(getByText('卡片内容')).toBeTruthy()
  })

  it('渲染封面与底部操作区', () => {
    const { getByText } = render(() => (
      <Card cover={<span>封面</span>} actions={<span>操作</span>}>
        正文
      </Card>
    ))
    expect(getByText('封面')).toBeTruthy()
    expect(getByText('操作')).toBeTruthy()
  })

  it('loading 时用骨架屏替代内容', () => {
    const { queryByText, container } = render(() => (
      <Card loading>
        <span>真实内容</span>
      </Card>
    ))
    expect(queryByText('真实内容')).toBeNull()
    const busy = container.querySelector('[aria-busy="true"]')
    expect(busy).toBeTruthy()
  })

  it('未传 title / extra 时不渲染头部', () => {
    const { container } = render(() => <Card>纯内容</Card>)
    expect(container.textContent).toContain('纯内容')
    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
  })

  it('bare 去掉框架，bodyStyle 与根 style 生效', () => {
    const { container } = render(() => (
      <Card bare style={{ width: '320px' }} bodyStyle={{ gap: '8px' }}>
        内容
      </Card>
    ))
    const root = container.firstElementChild as HTMLElement
    const body = container.querySelector('.ew-card__body') as HTMLElement

    expect(root.classList.contains('ew-card--bare')).toBe(true)
    expect(root.style.width).toBe('320px')
    expect(body.style.gap).toBe('8px')
  })
})
