import { afterEach } from 'vitest'
import { cleanup } from '@solidjs/testing-library'

/** 每个用例结束自动卸载 Solid 组件树 */
afterEach(() => cleanup())

/** jsdom 没有实现这两个观察器，统一给个空实现 */
class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

Object.assign(globalThis, {
  ResizeObserver: (globalThis as { ResizeObserver?: unknown }).ResizeObserver ?? ObserverStub,
  IntersectionObserver:
    (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver ?? ObserverStub,
})

/** jsdom 没有 matchMedia，默认按“未开启减弱动效”处理 */
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return false
      },
    }),
  })
}
