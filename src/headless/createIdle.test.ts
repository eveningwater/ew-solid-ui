import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createIdle, type IdleOptions, type IdleReturn } from './createIdle'

const mount = (options?: IdleOptions) => {
  let view!: IdleReturn
  const dispose = createRoot(root => {
    view = createIdle(options)
    return root
  })
  return { view, dispose }
}

const activity = (name: string, target: EventTarget = document) => {
  target.dispatchEvent(new Event(name))
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('createIdle', () => {
  it('超时后进入空闲态', () => {
    const { view, dispose } = mount({ timeout: 1000 })
    expect(view.idle()).toBe(false)

    vi.advanceTimersByTime(999)
    expect(view.idle()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(view.idle()).toBe(true)

    dispose()
  })

  it('任意活动事件重置计时器', () => {
    const { view, dispose } = mount({ timeout: 1000 })

    vi.advanceTimersByTime(900)
    activity('pointermove')
    vi.advanceTimersByTime(900)
    expect(view.idle()).toBe(false)

    activity('keydown')
    vi.advanceTimersByTime(999)
    expect(view.idle()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(view.idle()).toBe(true)

    dispose()
  })

  it('initial 为 false 时不启动首次计时', () => {
    const { view, dispose } = mount({ timeout: 1000, initial: false })

    vi.advanceTimersByTime(5000)
    expect(view.idle()).toBe(false)

    view.reset()
    vi.advanceTimersByTime(1000)
    expect(view.idle()).toBe(true)

    dispose()
  })

  it('支持自定义 target 与 events', () => {
    const target = document.createElement('section')
    document.body.appendChild(target)
    const { view, dispose } = mount({ timeout: 1000, target, events: ['mousemove'] })

    vi.advanceTimersByTime(900)
    activity('mousemove', target)
    vi.advanceTimersByTime(900)
    expect(view.idle()).toBe(false)

    // 未订阅的事件不重置计时 / Events outside the list do not reset the timer
    activity('pointermove', target)
    vi.advanceTimersByTime(100)
    expect(view.idle()).toBe(true)

    dispose()
    target.remove()
  })

  it('卸载后清理计时器与监听', () => {
    const { view, dispose } = mount({ timeout: 1000 })
    dispose()

    vi.advanceTimersByTime(5000)
    expect(view.idle()).toBe(false)

    activity('pointermove')
    vi.advanceTimersByTime(5000)
    expect(view.idle()).toBe(false)
  })
})