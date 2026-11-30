import { render } from '@solidjs/testing-library'
import { ParticleField } from './ParticleField'

type Context2D = CanvasRenderingContext2D

const createFakeContext = () => {
  const calls: string[] = []
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push(name)
      return args.length
    }
  const context = {
    calls,
    setTransform: record('setTransform'),
    clearRect: record('clearRect'),
    beginPath: record('beginPath'),
    moveTo: record('moveTo'),
    lineTo: record('lineTo'),
    stroke: record('stroke'),
    arc: record('arc'),
    fill: record('fill'),
    lineWidth: 1,
    globalAlpha: 1,
    strokeStyle: '',
    fillStyle: '',
  }
  return context
}

describe('ParticleField', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('容器与 canvas 均渲染，无 2D 上下文时组件不崩溃', () => {
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(null as unknown as Context2D)

    const { container } = render(() => <ParticleField count={10} />)

    const host = container.querySelector('.ew-particle') as HTMLElement
    expect(host).not.toBeNull()
    expect(host.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('canvas.ew-particle__canvas')).not.toBeNull()
    expect(getContext).toHaveBeenCalledWith('2d')
  })

  it('有 2D 上下文时按帧绘制粒子与连线', () => {
    vi.useFakeTimers()
    const context = createFakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as Context2D,
    )

    const { container } = render(() => (
      <ParticleField count={6} linkDistance={400} speed={0.5} color="#ff8800" />
    ))
    const canvas = container.querySelector('canvas') as HTMLCanvasElement

    vi.advanceTimersByTime(100)

    expect(canvas.width).toBeGreaterThanOrEqual(1)
    expect(canvas.height).toBeGreaterThanOrEqual(1)
    expect(context.calls).toContain('clearRect')
    expect(context.calls).toContain('arc')
    expect(context.calls).toContain('fill')
    // 粒子在 0 尺寸容器里全部聚集，连线也会被绘制
    expect(context.calls).toContain('stroke')
  })

  it('opacity / fixed / class 生效', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      null as unknown as Context2D,
    )
    const { container } = render(() => <ParticleField opacity={0.3} fixed class="hero-particles" />)
    const host = container.querySelector('.ew-particle') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('0.3')
    expect(host.classList.contains('ew-bg--fixed')).toBe(true)
    expect(host.classList.contains('hero-particles')).toBe(true)
  })

  it('卸载时移除 visibilitychange 监听', () => {
    vi.useFakeTimers()
    const context = createFakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as Context2D,
    )
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const { unmount } = render(() => <ParticleField count={3} />)

    expect(add.mock.calls.some(([name]) => name === 'visibilitychange')).toBe(true)

    unmount()

    expect(remove.mock.calls.some(([name]) => name === 'visibilitychange')).toBe(true)
  })
})
