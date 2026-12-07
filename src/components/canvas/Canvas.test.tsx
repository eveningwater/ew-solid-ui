import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSignal } from 'solid-js'
import { render } from '@solidjs/testing-library'
import { LocaleProvider } from '../../locale'
import { enUS } from '../../locale/en-US'
import { Canvas } from './Canvas'

type GetContext = typeof HTMLCanvasElement.prototype.getContext

const originalGetContext = HTMLCanvasElement.prototype.getContext

/** 用假上下文替换 getContext，返回调用记录 / Replace getContext with a fake context and return the call log */
const stubContext = (factory: (type: string) => unknown) => {
  const calls: string[] = []
  HTMLCanvasElement.prototype.getContext = function (type: string) {
    calls.push(type)
    return factory(type) as never
  } as GetContext
  return calls
}

afterEach(() => {
  HTMLCanvasElement.prototype.getContext = originalGetContext
  vi.restoreAllMocks()
})

describe('Canvas', () => {
  it('创建上下文后回调 onCreated，并隐藏 loading 插槽', () => {
    const calls = stubContext(() => ({}))
    const onCreated = vi.fn()
    const { container, queryByText } = render(() => (
      <Canvas onCreated={onCreated}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(onCreated).toHaveBeenCalledTimes(1)
    // 默认优先 webgl2 / webgl2 is requested first by default
    expect(calls[0]).toBe('webgl2')

    const context = onCreated.mock.calls[0][0]
    expect(context.canvas).toBe(container.querySelector('canvas'))
    expect(context.gl).not.toBeNull()

    // 上下文就绪后不再显示 loading 插槽 / The loading slot disappears once the context is ready
    expect(queryByText('装载中…')).toBeNull()
  })

  it('webgl2 不可用时回退到 webgl', () => {
    const calls = stubContext(type => (type === 'webgl2' ? null : {}))
    const onCreated = vi.fn()
    render(() => <Canvas onCreated={onCreated} />)

    expect(calls).toEqual(['webgl2', 'webgl'])
    expect(onCreated).toHaveBeenCalledTimes(1)
  })

  it('没有可用上下文时渲染 fallback，且不触发 onCreated', () => {
    stubContext(() => null)
    const onCreated = vi.fn()
    const { getByText, queryByText } = render(() => (
      <Canvas onCreated={onCreated} fallback={<span>浏览器不支持 WebGL</span>}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(getByText('浏览器不支持 WebGL')).toBeTruthy()
    expect(queryByText('装载中…')).toBeNull()
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('未提供 fallback 时使用 locale 默认文案', () => {
    stubContext(() => null)
    const zh = render(() => <Canvas />)
    expect(zh.getByText('当前环境不支持画布')).toBeTruthy()

    const en = render(() => (
      <LocaleProvider locale={enUS}>
        <Canvas />
      </LocaleProvider>
    ))
    expect(en.getByText('Canvas is not available')).toBeTruthy()
  })

  it('contextType 为 2d 时只请求 2d 上下文', () => {
    const calls = stubContext(() => ({}))
    const onCreated = vi.fn()
    render(() => <Canvas contextType="2d" onCreated={onCreated} />)

    expect(calls).toEqual(['2d'])
    expect(onCreated).toHaveBeenCalledTimes(1)
  })

  it('canvas 带 role=img 与可访问名称', () => {
    stubContext(() => ({}))
    const labeled = render(() => <Canvas ariaLabel="场景画布" />)
    const canvas = labeled.container.querySelector('canvas')
    expect(canvas?.getAttribute('role')).toBe('img')
    expect(canvas?.getAttribute('aria-label')).toBe('场景画布')

    const fallbackLabel = render(() => <Canvas />)
    expect(fallbackLabel.container.querySelector('canvas')?.getAttribute('aria-label')).toBe(
      '画布',
    )
  })

  it('role 可切到 application，并默认可聚焦', () => {
    stubContext(() => ({}))
    const { container } = render(() => <Canvas role="application" />)
    const canvas = container.querySelector('canvas')

    expect(canvas?.getAttribute('role')).toBe('application')
    expect(canvas?.getAttribute('tabindex')).toBe('0')
  })

  it('tabindex 与 touchAction 可覆盖默认值', () => {
    stubContext(() => ({}))
    const { container } = render(() => (
      <Canvas role="application" tabindex={-1} touchAction="pan-y" />
    ))
    const canvas = container.querySelector('canvas')

    expect(canvas?.getAttribute('tabindex')).toBe('-1')
    expect(canvas?.style.getPropertyValue('touch-action')).toBe('pan-y')
  })

  it('上下文丢失后显示 fallback，恢复后重新回调 onCreated', () => {
    stubContext(() => ({}))
    const onCreated = vi.fn()
    const { container, getByText } = render(() => (
      <Canvas onCreated={onCreated} fallback={<span>上下文已丢失</span>} />
    ))
    const canvas = container.querySelector('canvas')!

    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    expect(getByText('上下文已丢失')).toBeTruthy()

    canvas.dispatchEvent(new Event('webglcontextrestored'))
    expect(onCreated).toHaveBeenCalledTimes(2)
  })

  it('测量到尺寸后回调 onResize', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const onResize = vi.fn()
    render(() => <Canvas onResize={onResize} />)

    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 320, height: 200, dpr: expect.any(Number) }),
    )
  })

  it('overlay 常驻显示在画布上方', () => {
    stubContext(() => ({}))
    const { container, getByText } = render(() => (
      <Canvas overlay={<span>资产加载中</span>}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(getByText('资产加载中')).toBeTruthy()
    expect(container.querySelector('.ew-canvas__slot')).toBeTruthy()
  })

  it('ref 收到根容器，供 createPointer 等工具定位', () => {
    stubContext(() => ({}))
    const ref = vi.fn()
    const { container } = render(() => <Canvas ref={ref} />)

    expect(ref).toHaveBeenCalledTimes(1)
    expect(ref.mock.calls[0][0]).toBe(container.querySelector('.ew-canvas'))
  })

  it('paused 时不启动渲染循环', () => {
    stubContext(() => ({}))
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(1)
    render(() => <Canvas paused onFrame={() => {}} />)

    expect(raf).not.toHaveBeenCalled()
  })

  it('上下文创建失败时不启动 onFrame 渲染循环', () => {
    stubContext(() => null)
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(1)
    const onFrame = vi.fn()
    render(() => <Canvas onFrame={onFrame} fallback={<span>不支持 WebGL</span>} />)

    expect(raf).not.toHaveBeenCalled()
    expect(onFrame).not.toHaveBeenCalled()
  })

  it('上下文丢失后切回未暂停状态也不会重启循环', () => {
    stubContext(() => ({}))
    let id = 0
    const callbacks = new Map<number, FrameRequestCallback>()
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(callback => {
      id += 1
      callbacks.set(id, callback)
      return id
    })
    vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(frame => {
      callbacks.delete(frame)
    })

    const flush = () => {
      const pending = [...callbacks.values()]
      callbacks.clear()
      for (const callback of pending) callback(16)
    }

    const onFrame = vi.fn()
    const [paused, setPaused] = createSignal(false)
    const { container } = render(() => <Canvas paused={paused()} onFrame={onFrame} />)

    flush()
    expect(onFrame).toHaveBeenCalled()

    container
      .querySelector('canvas')!
      .dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    callbacks.clear()
    onFrame.mockClear()

    // 丢失后反复切换 paused，不应把循环重新拉起 / Toggling paused after loss must not restart the loop
    setPaused(true)
    setPaused(false)
    flush()

    expect(onFrame).not.toHaveBeenCalled()
  })

  it('bufferMode 为 external 时不写绘制缓冲区，但仍回调尺寸', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const onResize = vi.fn()
    const { container } = render(() => <Canvas bufferMode="external" onResize={onResize} />)
    const canvas = container.querySelector('canvas')!

    expect(canvas.width).toBe(300)
    expect(canvas.height).toBe(150)
    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 320, height: 200 }),
    )
  })

  it('quality 限制像素比上限，只降不升', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)

    const { container: full } = render(() => <Canvas dpr={[2, 2]} />)
    expect(full.querySelector('canvas')!.width).toBe(640)
    expect(full.querySelector('canvas')!.height).toBe(400)

    const { container: capped } = render(() => <Canvas dpr={[2, 2]} quality={2} />)
    expect(capped.querySelector('canvas')!.width).toBe(320)
    expect(capped.querySelector('canvas')!.height).toBe(200)
  })
})