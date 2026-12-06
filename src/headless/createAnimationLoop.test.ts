import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createAnimationLoop,
  type AnimationLoopFrame,
  type AnimationLoopOptions,
  type AnimationLoopReturn,
} from './createAnimationLoop'

const frames = new Map<number, FrameRequestCallback>()
let nextId = 1
let clock = 0

const step = (delta = 16) => {
  clock += delta
  const batch = [...frames.values()]
  frames.clear()
  for (const callback of batch) callback(clock)
}

const setVisibility = (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

const mount = (options?: AnimationLoopOptions) => {
  const received: AnimationLoopFrame[] = []
  let view!: AnimationLoopReturn
  const dispose = createRoot(root => {
    view = createAnimationLoop(frame => received.push(frame), options)
    return root
  })
  return { view, received, dispose }
}

beforeEach(() => {
  frames.clear()
  nextId = 1
  clock = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextId++
    frames.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    frames.delete(id)
  })
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  setVisibility('visible')
})

describe('createAnimationLoop', () => {
  it('start 幂等，按帧给出 delta / elapsed / fps', () => {
    const { view, received, dispose } = mount()
    expect(view.running()).toBe(false)

    view.start()
    view.start()
    expect(view.running()).toBe(true)
    expect(frames.size).toBe(1)

    step(16)
    expect(received[0]).toEqual({ delta: 16, elapsed: 16, fps: 63 })

    step(16)
    expect(received[1]).toEqual({ delta: 16, elapsed: 32, fps: 63 })

    dispose()
  })

  it('stop 取消 rAF，卸载后不再产生帧', () => {
    const { view, received, dispose } = mount()
    view.start()
    step(16)
    expect(received).toHaveLength(1)

    view.stop()
    expect(view.running()).toBe(false)
    expect(frames.size).toBe(0)

    step(16)
    expect(received).toHaveLength(1)
    dispose()
  })

  it('fps 使用最近 30 帧滑窗平滑', () => {
    const { view, received, dispose } = mount()
    view.start()
    for (let index = 0; index < 30; index++) step(16)
    expect(received.at(-1)?.fps).toBe(63)

    for (let index = 0; index < 30; index++) step(32)
    // 窗口内全是 32ms，帧率回落到 31 / The window holds only 32ms frames, fps settles at 31
    expect(received.at(-1)?.fps).toBe(31)

    dispose()
  })

  it('隐藏时暂停，恢复可见后继续且不把隐藏间隔计入 delta', () => {
    const { view, received, dispose } = mount()
    view.start()
    step(16)

    setVisibility('hidden')
    expect(frames.size).toBe(0)
    expect(view.running()).toBe(true)

    step(1000)
    expect(received).toHaveLength(1)

    setVisibility('visible')
    expect(frames.size).toBe(1)
    step(16)
    expect(received[1].delta).toBe(16)

    dispose()
  })

  it('用户 stop 后不再自动恢复', () => {
    const { view, dispose } = mount()
    view.start()
    view.stop()

    setVisibility('hidden')
    setVisibility('visible')
    expect(frames.size).toBe(0)
    expect(view.running()).toBe(false)

    dispose()
  })

  it('pauseOnHidden 为 false 时隐藏不暂停', () => {
    const { view, dispose } = mount({ pauseOnHidden: false })
    view.start()
    setVisibility('hidden')
    expect(frames.size).toBe(1)

    dispose()
  })

  it('卸载时取消挂起的帧', () => {
    const { view, dispose } = mount()
    view.start()
    expect(frames.size).toBe(1)

    dispose()
    expect(frames.size).toBe(0)
  })
})