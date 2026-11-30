import { render } from '@solidjs/testing-library'
import { Marquee } from './Marquee'

describe('Marquee', () => {
  it('内容渲染两份，第二份对读屏隐藏', () => {
    const { container, getAllByText } = render(() => (
      <Marquee content={() => <span>滚动项</span>} />
    ))
    expect(getAllByText('滚动项')).toHaveLength(2)
    const groups = container.querySelectorAll('.ew-marquee__group')
    expect(groups).toHaveLength(2)
    expect(groups[1].getAttribute('aria-hidden')).toBe('true')
    expect(groups[0].getAttribute('aria-hidden')).toBeNull()
  })

  it('默认写入 18s 时长、32px 间距，并启用悬停暂停', () => {
    const { container } = render(() => <Marquee content={() => <span>默认</span>} />)
    const host = container.querySelector('.ew-marquee') as HTMLElement
    expect(host.style.getPropertyValue('--ew-marquee-duration')).toBe('18s')
    expect(host.style.getPropertyValue('--ew-marquee-gap')).toBe('32px')
    expect(host.classList.contains('ew-marquee--pausable')).toBe(true)
    expect(host.classList.contains('ew-marquee--reverse')).toBe(false)
  })

  it('duration / gap 覆盖默认值', () => {
    const { container } = render(() => (
      <Marquee duration={6} gap={12} content={() => <span>自定义</span>} />
    ))
    const host = container.querySelector('.ew-marquee') as HTMLElement
    expect(host.style.getPropertyValue('--ew-marquee-duration')).toBe('6s')
    expect(host.style.getPropertyValue('--ew-marquee-gap')).toBe('12px')
  })

  it('reverse 时加反向类名', () => {
    const { container } = render(() => <Marquee reverse content={() => <span>反向</span>} />)
    expect(container.querySelector('.ew-marquee')!.classList.contains('ew-marquee--reverse')).toBe(
      true,
    )
  })

  it('pauseOnHover={false} 时移除可暂停类名并合并外部 class', () => {
    const { container } = render(() => (
      <Marquee pauseOnHover={false} class="brand-strip" content={() => <span>不暂停</span>} />
    ))
    const host = container.querySelector('.ew-marquee') as HTMLElement
    expect(host.classList.contains('ew-marquee--pausable')).toBe(false)
    expect(host.classList.contains('brand-strip')).toBe(true)
  })
})
