import { createRoot, createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDropUp } from './useDropUp'

/** 浮层几何只读取这几个字段 / The popper geometry only reads these fields */
const createRect = (top: number, height: number) =>
  ({
    top,
    bottom: top + height,
    left: 0,
    right: 240,
    width: 240,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect

/** 与 getViewportBounds 的回退保持一致：clientHeight 为 0 时用 innerHeight / Mirrors the fallback in getViewportBounds */
const viewportHeight = () => document.documentElement.clientHeight || window.innerHeight

const createHarness = (top: number, height: number, panelHeight: number) => {
  const frames: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback)
    return frames.length
  })

  const root = document.createElement('div')
  const panel = document.createElement('div')
  panel.className = 'test-panel'
  // happy-dom 没有布局，面板高度直接打桩 / happy-dom has no layout, so stub the panel height
  Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: panelHeight })
  root.appendChild(panel)
  root.getBoundingClientRect = () => createRect(top, height)

  const [open, setOpen] = createSignal(false)
  let hook!: ReturnType<typeof useDropUp>
  const dispose = createRoot(disposeRoot => {
    hook = useDropUp(open, '.test-panel', () => 'start')
    hook.setRootEl(root)
    return disposeRoot
  })

  return {
    frames,
    setOpen,
    dropUp: () => hook.dropUp(),
    dispose,
  }
}

describe('useDropUp', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('下方放不下且上方足够时向上翻转', () => {
    const harness = createHarness(viewportHeight() - 40, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.dropUp()).toBe(true)
    harness.dispose()
  })

  it('下方空间充足时保持向下', () => {
    const harness = createHarness(10, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.dropUp()).toBe(false)
    harness.dispose()
  })

  it('关闭后复位为向下', () => {
    const harness = createHarness(viewportHeight() - 40, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))
    expect(harness.dropUp()).toBe(true)

    harness.setOpen(false)
    expect(harness.dropUp()).toBe(false)
    harness.dispose()
  })
})