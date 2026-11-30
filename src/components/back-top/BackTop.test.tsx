import { fireEvent, render } from '@solidjs/testing-library'
import { BackTop } from './BackTop'

describe('BackTop', () => {
  it('未达到可视高度时不渲染按钮', () => {
    const { queryByRole } = render(() => <BackTop visibilityHeight={400} />)
    expect(queryByRole('button')).toBeNull()
  })

  it('滚动超过阈值后显示按钮', () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const { queryByRole } = render(() => (
      <BackTop target={() => target} visibilityHeight={100} />
    ))
    expect(queryByRole('button')).toBeNull()

    target.scrollTop = 200
    fireEvent.scroll(target)
    expect(queryByRole('button', { name: '回到顶部' })).toBeTruthy()
    document.body.removeChild(target)
  })

  it('点击按钮回到顶部并回调 onClick', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)
    const onClick = vi.fn()

    const { getByRole } = render(() => (
      <BackTop target={() => target} onClick={onClick} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    document.body.removeChild(target)
  })

  it('smooth 为 false 时使用即时滚动', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)

    const { getByRole } = render(() => (
      <BackTop target={() => target} smooth={false} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
    document.body.removeChild(target)
  })
})
