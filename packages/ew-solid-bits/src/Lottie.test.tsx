import { render, waitFor } from '@solidjs/testing-library'
import { Lottie } from './Lottie'

const mocks = vi.hoisted(() => {
  const animation = {
    destroy: vi.fn(),
    play: vi.fn(),
    goToAndStop: vi.fn(),
    setSpeed: vi.fn(),
    addEventListener: vi.fn(),
  }
  return {
    animation,
    loadAnimation: vi.fn((_options: Record<string, unknown>) => animation),
  }
})

vi.mock('lottie-web', () => ({
  default: { loadAnimation: mocks.loadAnimation },
}))

const clearMocks = () => {
  mocks.loadAnimation.mockClear()
  Object.values(mocks.animation).forEach(fn => fn.mockClear())
}

describe('Lottie', () => {
  beforeEach(clearMocks)

  it('传入 data 时调用 loadAnimation 并自动播放', async () => {
    const data = { v: '5.7.0', layers: [] }
    const { container } = render(() => <Lottie data={data} />)

    await waitFor(() => expect(mocks.loadAnimation).toHaveBeenCalledTimes(1))

    const options = mocks.loadAnimation.mock.calls[0][0] as Record<string, unknown>
    expect(options.container).toBe(container.querySelector('.ew-lottie'))
    expect(options.renderer).toBe('svg')
    expect(options.loop).toBe(true)
    expect(options.autoplay).toBe(false)
    expect(options.animationData).toBe(data)
    expect('path' in options).toBe(false)

    expect(mocks.animation.setSpeed).toHaveBeenCalledWith(1)
    expect(mocks.animation.play).toHaveBeenCalledTimes(1)
    expect(mocks.animation.goToAndStop).not.toHaveBeenCalled()
    expect(mocks.animation.addEventListener).toHaveBeenCalledWith('complete', expect.any(Function))
  })

  it('传入 src 时改用 path 加载，renderer / loop / speed 透传', async () => {
    render(() => <Lottie src="/anim/loading.json" renderer="canvas" loop={3} speed={2} />)

    await waitFor(() => expect(mocks.loadAnimation).toHaveBeenCalledTimes(1))

    const options = mocks.loadAnimation.mock.calls[0][0] as Record<string, unknown>
    expect(options.path).toBe('/anim/loading.json')
    expect(options.renderer).toBe('canvas')
    expect(options.loop).toBe(3)
    expect(mocks.animation.setSpeed).toHaveBeenCalledWith(2)
  })

  it('autoplay={false} 时停在首帧', async () => {
    render(() => <Lottie data={{ layers: [] }} autoplay={false} />)

    await waitFor(() => expect(mocks.loadAnimation).toHaveBeenCalledTimes(1))

    expect(mocks.animation.goToAndStop).toHaveBeenCalledWith(0, true)
    expect(mocks.animation.play).not.toHaveBeenCalled()
  })

  it('卸载时销毁动画实例', async () => {
    const { unmount } = render(() => <Lottie data={{ layers: [] }} />)

    await waitFor(() => expect(mocks.loadAnimation).toHaveBeenCalledTimes(1))

    unmount()
    expect(mocks.animation.destroy).toHaveBeenCalledTimes(1)
  })

  it('未提供 data / src 时不加载动画', async () => {
    render(() => <Lottie />)
    await Promise.resolve()
    expect(mocks.loadAnimation).not.toHaveBeenCalled()
  })

  it('传入 ariaLabel 时作为图片语义暴露给读屏', () => {
    const { container } = render(() => <Lottie data={{ layers: [] }} ariaLabel="加载动画" />)
    const host = container.querySelector('.ew-lottie') as HTMLElement
    expect(host.getAttribute('role')).toBe('img')
    expect(host.getAttribute('aria-label')).toBe('加载动画')
    expect(host.hasAttribute('aria-hidden')).toBe(false)
  })

  it('未传 ariaLabel 时对读屏隐藏', () => {
    const { container } = render(() => <Lottie data={{ layers: [] }} />)
    const host = container.querySelector('.ew-lottie') as HTMLElement
    expect(host.getAttribute('aria-hidden')).toBe('true')
    expect(host.hasAttribute('role')).toBe(false)
    expect(host.hasAttribute('aria-label')).toBe(false)
  })

  it('width / height 数字按 px 处理，缺省撑满父级', () => {
    const sized = render(() => <Lottie data={{ layers: [] }} width={120} height="5rem" />)
    const sizedHost = sized.container.querySelector('.ew-lottie') as HTMLElement
    expect(sizedHost.style.getPropertyValue('width')).toBe('120px')
    expect(sizedHost.style.getPropertyValue('height')).toBe('5rem')

    const auto = render(() => <Lottie data={{ layers: [] }} />)
    const autoHost = auto.container.querySelector('.ew-lottie') as HTMLElement
    expect(autoHost.style.getPropertyValue('width')).toBe('100%')
    expect(autoHost.style.getPropertyValue('height')).toBe('100%')
  })
})
