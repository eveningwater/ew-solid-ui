import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElementSize, type ElementSizeOptions, type ElementSizeReturn } from './createElementSize'

interface ObserverRecord {
  callback: ResizeObserverCallback
  targets: Set<Element>
  disconnected: boolean
}

const observers: ObserverRecord[] = []

class ResizeObserverStub {
  private record: ObserverRecord

  constructor(callback: ResizeObserverCallback) {
    this.record = { callback, targets: new Set<Element>(), disconnected: false }
    observers.push(this.record)
  }

  observe(element: Element) {
    this.record.targets.add(element)
  }

  unobserve(element: Element) {
    this.record.targets.delete(element)
  }

  disconnect() {
    this.record.disconnected = true
    this.record.targets.clear()
  }

  takeRecords() {
    return []
  }
}

const createBox = (width: number, height: number) => {
  const element = document.createElement('div')
  const size = { width, height }
  element.getBoundingClientRect = () =>
    ({
      width: size.width,
      height: size.height,
      top: 0,
      left: 0,
      right: size.width,
      bottom: size.height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect
  document.body.appendChild(element)
  return { element, size }
}

const mount = (
  target?: HTMLElement | (() => HTMLElement | undefined),
  options?: ElementSizeOptions,
) => {
  let view!: ElementSizeReturn
  const dispose = createRoot(root => {
    view = createElementSize(target, options)
    return root
  })
  return { view, dispose }
}

const triggerResize = (width: number, height: number) => {
  const record = observers.at(-1)
  if (!record) return
  for (const element of record.targets) {
    element.getBoundingClientRect = () =>
      ({
        width,
        height,
        top: 0,
        left: 0,
        right: width,
        bottom: height,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect
  }
  record.callback([], record as unknown as ResizeObserver)
}

beforeEach(() => {
  observers.length = 0
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 1 })
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('createElementSize', () => {
  it('绑定元素后读取尺寸，ResizeObserver 回调后更新', () => {
    const { element } = createBox(120, 80)
    const { view, dispose } = mount(() => element)

    expect(view.width()).toBe(120)
    expect(view.height()).toBe(80)

    triggerResize(300, 240)
    expect(view.width()).toBe(300)
    expect(view.height()).toBe(240)

    dispose()
    expect(observers.at(-1)?.disconnected).toBe(true)
  })

  it('未传 target 时由 ref 绑定元素', () => {
    const { element } = createBox(64, 32)
    const { view, dispose } = mount()

    expect(view.width()).toBe(0)
    view.ref(element)
    expect(view.width()).toBe(64)
    expect(view.height()).toBe(32)

    view.ref(undefined)
    expect(view.width()).toBe(0)

    dispose()
  })

  it('dpr 追踪 devicePixelRatio，窗口 resize 时更新', () => {
    const { element } = createBox(10, 10)
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 })
    const { view, dispose } = mount(() => element)

    expect(view.dpr()).toBe(2)

    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 3 })
    window.dispatchEvent(new Event('resize'))
    expect(view.dpr()).toBe(3)

    dispose()
  })

  it('options.dpr 为 false 时恒为 1', () => {
    const { element } = createBox(10, 10)
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 })
    const { view, dispose } = mount(() => element, { dpr: false })

    expect(view.dpr()).toBe(1)
    window.dispatchEvent(new Event('resize'))
    expect(view.dpr()).toBe(1)

    dispose()
  })

  it('缺少 ResizeObserver 时退回 window resize，卸载后移除监听', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const { element, size } = createBox(100, 50)
    const { view, dispose } = mount(() => element)

    expect(view.width()).toBe(100)

    size.width = 200
    size.height = 150
    window.dispatchEvent(new Event('resize'))
    expect(view.width()).toBe(200)
    expect(view.height()).toBe(150)

    dispose()
    size.width = 400
    window.dispatchEvent(new Event('resize'))
    expect(view.width()).toBe(200)
  })
})