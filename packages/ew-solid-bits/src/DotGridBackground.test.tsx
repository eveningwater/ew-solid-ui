import { fireEvent, render } from '@solidjs/testing-library'
import { DotGridBackground } from './DotGridBackground'

describe('DotGridBackground', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染点阵底层与光晕层，并对读屏隐藏', () => {
    const { container } = render(() => <DotGridBackground />)
    const host = container.querySelector('.ew-dot-grid') as HTMLElement
    expect(host.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.ew-dot-grid__base')).not.toBeNull()
    expect(container.querySelector('.ew-dot-grid__glow')).not.toBeNull()
  })

  it('默认值：opacity 1、size 26px、dotSize 1.2px、radius 240px', () => {
    const { container } = render(() => <DotGridBackground />)
    const host = container.querySelector('.ew-dot-grid') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('1')
    expect(host.style.getPropertyValue('--ew-dot-size')).toBe('26px')
    expect(host.style.getPropertyValue('--ew-dot-radius')).toBe('1.2px')
    expect(host.style.getPropertyValue('--ew-dot-glow-radius')).toBe('240px')
    expect(host.style.getPropertyValue('--ew-dot-color')).toBe('var(--ew-accent)')
  })

  it('size / dotSize / radius / color / opacity 覆盖默认值', () => {
    const { container } = render(() => (
      <DotGridBackground size={18} dotSize={2} radius={120} color="#00ff00" opacity={0.5} />
    ))
    const host = container.querySelector('.ew-dot-grid') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('0.5')
    expect(host.style.getPropertyValue('--ew-dot-size')).toBe('18px')
    expect(host.style.getPropertyValue('--ew-dot-radius')).toBe('2px')
    expect(host.style.getPropertyValue('--ew-dot-glow-radius')).toBe('120px')
    expect(host.style.getPropertyValue('--ew-dot-color')).toBe('#00ff00')
  })

  it('指针移动后下一帧把相对坐标写入 CSS 变量', () => {
    vi.useFakeTimers()
    const { container } = render(() => <DotGridBackground />)
    const host = container.querySelector('.ew-dot-grid') as HTMLElement
    host.getBoundingClientRect = () =>
      ({ left: 20, top: 10, right: 0, bottom: 0, width: 0, height: 0, x: 20, y: 10 }) as DOMRect

    expect(host.style.getPropertyValue('--ew-dot-x')).toBe('')

    fireEvent.pointerMove(window, { clientX: 120, clientY: 60 })
    vi.advanceTimersByTime(50)

    expect(host.style.getPropertyValue('--ew-dot-x')).toBe('100px')
    expect(host.style.getPropertyValue('--ew-dot-y')).toBe('50px')
  })

  it('fixed 时固定到视口，并合并外部 class', () => {
    const { container } = render(() => <DotGridBackground fixed class="section-bg" />)
    const host = container.querySelector('.ew-dot-grid') as HTMLElement
    expect(host.classList.contains('ew-bg--fixed')).toBe(true)
    expect(host.classList.contains('section-bg')).toBe(true)
  })
})
