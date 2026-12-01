import { describe, expect, it } from 'vitest'
import { createRoot } from 'solid-js'
import { createVirtualizer, type VirtualizerReturn } from './createVirtualizer'

const waitFrame = () => new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))

describe('createVirtualizer', () => {
  it('按滚动位置计算窗口与上下占位高度', async () => {
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientHeight', { value: 100, configurable: true })
    document.body.appendChild(container)

    let virtualizer: VirtualizerReturn | undefined
    const dispose = createRoot(root => {
      virtualizer = createVirtualizer({
        count: () => 50,
        itemHeight: 20,
        container: () => container,
        overscan: 1,
      })
      return root
    })

    expect(virtualizer!.totalSize()).toBe(1000)
    expect(virtualizer!.range()).toEqual({ start: 0, end: 6 })
    expect(virtualizer!.offset()).toEqual({ top: 0, bottom: 880 })

    container.scrollTop = 40
    container.dispatchEvent(new Event('scroll'))
    await waitFrame()

    expect(virtualizer!.range()).toEqual({ start: 1, end: 8 })
    expect(virtualizer!.offset()).toEqual({ top: 20, bottom: 840 })

    dispose()
    container.remove()
  })

  it('itemHeight 传函数时按前缀和计算变高窗口', async () => {
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientHeight', { value: 40, configurable: true })
    document.body.appendChild(container)

    let virtualizer: VirtualizerReturn | undefined
    const dispose = createRoot(root => {
      virtualizer = createVirtualizer({
        count: () => 10,
        // 偶数行 10px、奇数行 30px
        itemHeight: index => (index % 2 === 0 ? 10 : 30),
        container: () => container,
        overscan: 0,
      })
      return root
    })

    expect(virtualizer!.totalSize()).toBe(200)
    expect(virtualizer!.range()).toEqual({ start: 0, end: 2 })

    container.scrollTop = 40
    container.dispatchEvent(new Event('scroll'))
    await waitFrame()

    expect(virtualizer!.range()).toEqual({ start: 2, end: 4 })
    expect(virtualizer!.offset()).toEqual({ top: 40, bottom: 120 })

    dispose()
    container.remove()
  })

  it('scrollToIndex 更新窗口起点', async () => {
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientHeight', { value: 100, configurable: true })
    document.body.appendChild(container)

    let virtualizer: VirtualizerReturn | undefined
    const dispose = createRoot(root => {
      virtualizer = createVirtualizer({
        count: () => 50,
        itemHeight: 20,
        container: () => container,
        overscan: 0,
      })
      return root
    })

    virtualizer!.scrollToIndex(20)
    await waitFrame()

    expect(container.scrollTop).toBe(400)
    expect(virtualizer!.range()).toEqual({ start: 20, end: 25 })

    dispose()
    container.remove()
  })
})