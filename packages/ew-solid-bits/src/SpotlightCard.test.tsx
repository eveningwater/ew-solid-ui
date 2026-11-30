import { fireEvent, render } from '@solidjs/testing-library'
import { SpotlightCard } from './SpotlightCard'

const stubRect = (element: HTMLElement, rect: Partial<DOMRect>) => {
  element.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
      ...rect,
    }) as DOMRect
}

describe('SpotlightCard', () => {
  it('渲染子内容与默认 CSS 变量', () => {
    const { container, getByText } = render(() => <SpotlightCard>卡片内容</SpotlightCard>)
    expect(getByText('卡片内容').classList.contains('ew-spotlight__inner')).toBe(true)
    const host = container.querySelector('.ew-spotlight') as HTMLElement
    expect(host.style.getPropertyValue('--ew-spot-radius')).toBe('220px')
    expect(host.style.getPropertyValue('--ew-spot-color')).toBe('var(--ew-accent)')
    expect(host.style.getPropertyValue('--ew-spot-surface')).toBe('var(--ew-card)')
  })

  it('radius / color / surface 覆盖默认变量', () => {
    const { container } = render(() => (
      <SpotlightCard radius={90} color="#ff0000" surface="#111111">
        自定义
      </SpotlightCard>
    ))
    const host = container.querySelector('.ew-spotlight') as HTMLElement
    expect(host.style.getPropertyValue('--ew-spot-radius')).toBe('90px')
    expect(host.style.getPropertyValue('--ew-spot-color')).toBe('#ff0000')
    expect(host.style.getPropertyValue('--ew-spot-surface')).toBe('#111111')
  })

  it('指针移动时把相对坐标写入 --ew-spot-x / --ew-spot-y', () => {
    const { container } = render(() => <SpotlightCard>跟随指针</SpotlightCard>)
    const host = container.querySelector('.ew-spotlight') as HTMLElement
    stubRect(host, { left: 10, top: 20 })

    fireEvent.pointerMove(host, { clientX: 130, clientY: 90 })

    expect(host.style.getPropertyValue('--ew-spot-x')).toBe('120px')
    expect(host.style.getPropertyValue('--ew-spot-y')).toBe('70px')
  })

  it('多次移动后坐标持续更新', () => {
    const { container } = render(() => <SpotlightCard>连续移动</SpotlightCard>)
    const host = container.querySelector('.ew-spotlight') as HTMLElement
    stubRect(host, { left: 0, top: 0 })

    fireEvent.pointerMove(host, { clientX: 5, clientY: 6 })
    expect(host.style.getPropertyValue('--ew-spot-x')).toBe('5px')
    expect(host.style.getPropertyValue('--ew-spot-y')).toBe('6px')

    fireEvent.pointerMove(host, { clientX: 40, clientY: 50 })
    expect(host.style.getPropertyValue('--ew-spot-x')).toBe('40px')
    expect(host.style.getPropertyValue('--ew-spot-y')).toBe('50px')
  })
})
