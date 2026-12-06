import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPageVisible } from './createPageVisible'

const setVisibility = (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
  document.dispatchEvent(new Event('visibilitychange'))
}

const mount = () => {
  let visible!: ReturnType<typeof createPageVisible>
  const dispose = createRoot(root => {
    visible = createPageVisible()
    return root
  })
  return { visible, dispose }
}

afterEach(() => {
  vi.unstubAllGlobals()
  setVisibility('visible')
})

describe('createPageVisible', () => {
  it('根据 visibilityState 初始化并在切换时更新', () => {
    setVisibility('visible')
    const { visible, dispose } = mount()
    expect(visible()).toBe(true)

    setVisibility('hidden')
    expect(visible()).toBe(false)

    setVisibility('visible')
    expect(visible()).toBe(true)

    dispose()
  })

  it('卸载后移除监听', () => {
    setVisibility('visible')
    const { visible, dispose } = mount()
    dispose()

    setVisibility('hidden')
    expect(visible()).toBe(true)
  })

  it('SSR 下恒为 true', () => {
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('document', undefined)
    const { visible, dispose } = mount()
    expect(visible()).toBe(true)
    dispose()
  })
})