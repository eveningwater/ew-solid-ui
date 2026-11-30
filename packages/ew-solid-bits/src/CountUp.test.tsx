import { render } from '@solidjs/testing-library'
import { CountUp } from './CountUp'

const textOf = (container: HTMLElement) =>
  (container.querySelector('.ew-count-up') as HTMLElement).textContent ?? ''

describe('CountUp', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('inView={false} 时立刻开始滚动，定时器推进后停在目标值', () => {
    vi.useFakeTimers()
    const { container } = render(() => <CountUp value={1234} inView={false} duration={1000} />)

    expect(textOf(container)).toBe('0')

    vi.advanceTimersByTime(500)
    const midway = Number(textOf(container).replace(/,/g, ''))
    expect(midway).toBeGreaterThan(0)
    expect(midway).toBeLessThan(1234)

    vi.advanceTimersByTime(800)
    expect(textOf(container)).toBe('1,234')
  })

  it('start 作为初始值，动画结束后到达 value', () => {
    vi.useFakeTimers()
    const { container } = render(() => (
      <CountUp value={200} start={100} inView={false} duration={400} />
    ))

    expect(textOf(container)).toBe('100')
    vi.advanceTimersByTime(600)
    expect(textOf(container)).toBe('200')
  })

  it('decimals / prefix / suffix 参与格式化', () => {
    vi.useFakeTimers()
    const { container } = render(() => (
      <CountUp value={12.345} decimals={2} prefix="$" suffix=" 元" inView={false} duration={300} />
    ))

    vi.advanceTimersByTime(500)
    expect(textOf(container)).toBe('$12.35 元')
  })

  it('separator={false} 时不做千分位分组', () => {
    vi.useFakeTimers()
    const { container } = render(() => (
      <CountUp value={1234567} separator={false} inView={false} duration={300} />
    ))

    vi.advanceTimersByTime(500)
    expect(textOf(container)).toBe('1234567')
  })

  it('挂载后卸载会取消未完成的动画帧', () => {
    vi.useFakeTimers()
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    const { container, unmount } = render(() => (
      <CountUp value={900} inView={false} duration={3000} />
    ))

    vi.advanceTimersByTime(100)
    const before = textOf(container)
    unmount()
    vi.advanceTimersByTime(3000)

    expect(cancel).toHaveBeenCalled()
    expect(before).not.toBe('900')
    cancel.mockRestore()
  })
})
