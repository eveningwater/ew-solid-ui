import { describe, expect, it, vi } from 'vitest'
import { createEffect, createRoot } from 'solid-js'
import { createMemoryStore } from './createMemoryStore'

describe('createMemoryStore', () => {
  it('按字段追踪：读取 count 时更新 name 不触发', () => {
    const store = createMemoryStore({ count: 0, name: 'a' })
    const seen: number[] = []
    const dispose = createRoot(dispose => {
      createEffect(() => seen.push(store.state.count))
      return dispose
    })

    store.setState({ name: 'b' })
    expect(seen).toEqual([0])

    store.setState({ count: 1 })
    expect(seen).toEqual([0, 1])

    dispose()
  })

  it('setState 支持函数式更新与浅合并', () => {
    const store = createMemoryStore({ count: 0, name: 'a' })

    store.setState(state => ({ count: state.count + 1 }))
    expect(store.getState()).toEqual({ count: 1, name: 'a' })

    store.setState({ name: 'b' })
    expect(store.getState()).toEqual({ count: 1, name: 'b' })
  })

  it('空更新不刷新订阅', () => {
    const store = createMemoryStore({ count: 0 })
    const listener = vi.fn()
    const off = store.subscribe(listener, { immediate: false })

    store.setState(() => null)
    store.setState({})

    expect(listener).not.toHaveBeenCalled()

    store.setState({ count: 1 })
    expect(listener).toHaveBeenCalledTimes(1)

    off()
  })

  it('replaceState 删除旧 key 并通知全部字段', () => {
    const store = createMemoryStore<{ count?: number; name?: string }>({ count: 1, name: 'a' })
    const seen: Array<number | undefined> = []
    const dispose = createRoot(dispose => {
      createEffect(() => seen.push(store.state.count))
      return dispose
    })

    store.replaceState({ name: 'b' })

    expect(store.getState()).toEqual({ name: 'b' })
    expect('count' in store.state).toBe(false)
    expect(seen).toEqual([1, undefined])

    dispose()
  })

  it('subscribe 默认立即回调一次，之后每次更新都回调', () => {
    const store = createMemoryStore({ count: 0 })
    const listener = vi.fn()
    const off = store.subscribe(listener)

    expect(listener).toHaveBeenCalledTimes(1)

    store.setState({ count: 1 })
    expect(listener).toHaveBeenCalledTimes(2)

    off()
  })

  it('immediate: false 只在后续更新时回调', () => {
    const store = createMemoryStore({ count: 0 })
    const listener = vi.fn()
    const off = store.subscribe(listener, { immediate: false })

    expect(listener).not.toHaveBeenCalled()

    store.setState({ count: 1 })
    expect(listener).toHaveBeenCalledTimes(1)

    off()
  })

  it('取消函数可重复调用，之后不再回调', () => {
    const store = createMemoryStore({ count: 0 })
    const listener = vi.fn()
    const off = store.subscribe(listener, { immediate: false })

    store.setState({ count: 1 })
    off()
    off()
    store.setState({ count: 2 })

    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('owner 销毁后自动取消订阅', () => {
    const store = createMemoryStore({ count: 0 })
    const listener = vi.fn()
    const dispose = createRoot(dispose => {
      store.subscribe(listener, { immediate: false })
      return dispose
    })

    dispose()
    store.setState({ count: 1 })

    expect(listener).not.toHaveBeenCalled()
  })

  it('Object.keys 与展开运算建立结构依赖', () => {
    const store = createMemoryStore<{ a: number; b?: number }>({ a: 1 })
    const snapshots: string[][] = []
    const dispose = createRoot(dispose => {
      createEffect(() => snapshots.push(Object.keys(store.state)))
      return dispose
    })

    store.setState({ b: 2 })

    expect(snapshots).toEqual([['a'], ['a', 'b']])

    dispose()
  })

  it('state 只读，直接赋值不生效', () => {
    const store = createMemoryStore({ count: 0 })

    expect(() => {
      ;(store.state as { count: number }).count = 1
    }).toThrow()
    expect(store.getState().count).toBe(0)
  })

  it('getState 返回普通对象，可结构化克隆', () => {
    const store = createMemoryStore({ count: 0, nested: { ok: true } })

    expect(structuredClone(store.getState())).toEqual({ count: 0, nested: { ok: true } })
  })
})