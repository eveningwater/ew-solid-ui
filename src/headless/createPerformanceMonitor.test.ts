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

  it('数字 dropBelow 每窗口只降一级', () => {
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60, dropBelow: 0.9 })
    view.stop()

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(1)

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(2)

    dispose()
  })

  it('数组 dropBelow 按 [1 档, 2 档] 阈值判定', () => {
    const { view, dispose } = mount({
      sampleSize: 2,
      targetFps: 60,
      dropBelow: [0.9, 0.5],
    })
    view.stop()

    // 40fps / 60 ≈ 0.67，低于 0.9 但不低于 0.5 / 40fps of 60 is about 0.67, below 0.9 but above 0.5
    for (let index = 0; index < 2; index++) view.sample(25)
    expect(view.level()).toBe(1)

    dispose()
  })

  it('raiseAbove 与 hysteresis 形成回升回差', () => {
    const { view, dispose } = mount({
      sampleSize: 2,
      targetFps: 60,
      raiseAbove: 0.8,
      hysteresis: 0.1,
    })
    view.stop()

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(2)

    // 50fps / 60 ≈ 0.83，高于 raiseAbove 但没过 0.9 的回差线 / 50fps of 60 is about 0.83, above raiseAbove but still inside the dead band
    for (let index = 0; index < 2; index++) view.sample(20)
    expect(view.level()).toBe(2)

    for (let index = 0; index < 2; index++) view.sample(16)
    expect(view.level()).toBe(1)

    dispose()
  })

  it('degradeOnly 只降不升', () => {
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60, degradeOnly: true })
    view.stop()

    for (let index = 0; index < 2; index++) view.sample(40)
    expect(view.level()).toBe(2)

    for (let index = 0; index < 4; index++) view.sample(16)
    expect(view.level()).toBe(2)

    dispose()
  })

  it('每个采样窗口回调 onSample', () => {
    const onSample = vi.fn()
    const { view, dispose } = mount({ sampleSize: 2, targetFps: 60, onSample })
    view.stop()

    view.sample(16)
    expect(onSample).not.toHaveBeenCalled()

    view.sample(16)
    expect(onSample).toHaveBeenCalledWith(63)

    dispose()
  })
})