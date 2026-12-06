import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createPerformanceMonitor,
  type PerformanceMonitorOptions,
  type PerformanceMonitorReturn,
} from './createPerformanceMonitor'

let pending: FrameRequestCallback | null = null
let clock = 0
let cancel: ReturnType<typeof vi.fn>

const mount = (options?: PerformanceMonitorOptions) => {
  let view!: PerformanceMonitorReturn
  const dispose = createRoot(root => {
    view = createPerformanceMonitor(options)
    return root
  })
  return { view, dispose }
}

const step = (delta: number) => {
  clock += delta
  const callback = pending
  pending = null
  callback?.(clock)
}

beforeEach(() => {
  pending = null
  clock = 0
  cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    pending = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', cancel)
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('createPerformanceMonitor', () => {
  it('采样满窗口后才计算 fps', () => {
    const { view, dispose } = mount({ sampleSize: 4, targetFps: 60 })
    view.stop()

    for (let index = 0; index < 3; index++) view.sample(16)
    expect(view.fps()).toBe(0)

    view.sample(16)
    expect(view.fps()).toBe(63)
    expect(view.level()).toBe(0)

    dispose()
  })

  it('低于目标 50% 降到 2 档并回调', () => {
    const onQualityChange = vi.fn()
    const { view, dispose } = mount({ sampleSize: 4, targetFps: 60, onQualityChange })
    view.stop()

    for (let index = 0; index < 4; index++) view.sample(40)
    expect(view.fps()).toBe(25)
    expect(view.level()).toBe(2)
    expect(onQualityChange).toHaveBeenCalledWith(2)

    dispose()
  })

  it('低于目标 75% 但高于 50% 降到 1 档', () => {
    const { view, dispose } = mount({ sampleSize: 4, targetFps: 60 })
    view.stop()

    for (let index = 0; index < 4; index++) view.sample(25)
    expect(view.fps()).toBe(40)
    expect(view.level()).toBe(1)

    dispose()
  })

  it('高于目标 90% 时逐级回落', () => {
    const onQualityChange = vi.fn()
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60, onQualityChange })
    view.stop()

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(2)

    for (let index = 0; index < 2; index++) view.sample(16)
    expect(view.level()).toBe(1)

    for (let index = 0; index < 2; index++) view.sample(16)
    expect(view.level()).toBe(0)

    expect(onQualityChange.mock.calls).toEqual([[2], [1], [0]])

    dispose()
  })

  it('reset 清空采样与档位', () => {
    const onQualityChange = vi.fn()
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60, onQualityChange })
    view.stop()

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(2)

    view.reset()
    expect(view.fps()).toBe(0)
    expect(view.level()).toBe(0)
    expect(onQualityChange).toHaveBeenLastCalledWith(0)

    dispose()
  })

  it('忽略非法 delta', () => {
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60 })
    view.stop()

    view.sample(0)
    view.sample(Number.NaN)
    view.sample(16)
    expect(view.fps()).toBe(0)

    dispose()
  })

  it('创建时自动用 rAF 采样，卸载后停止', () => {
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60 })
    expect(pending).not.toBeNull()

    step(16)
    step(16)
    expect(view.fps()).toBe(63)

    dispose()
    expect(cancel).toHaveBeenCalled()
  })
})