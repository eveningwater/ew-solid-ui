import { describe, expect, it, vi } from 'vitest'
import { createRoot } from 'solid-js'
import { StoreType } from '@ew-color-picker/utils/solid'
import { useStorage, type UseStorageReturn } from './useStorage'

let seed = 0
const uniqueKey = () => `ew-headless-storage-${Date.now()}-${seed++}`

const withRoot = <T>(fn: () => UseStorageReturn<T>) => {
  let result!: UseStorageReturn<T>
  const dispose = createRoot(rootDispose => {
    result = fn()
    return rootDispose
  })
  return { result, dispose }
}

describe('useStorage', () => {
  it('无存储值时返回初始值，写入后同步信号与 localStorage', () => {
    const key = uniqueKey()
    const { result, dispose } = withRoot(() => useStorage(key, { name: 'ew' }))

    expect(result.value()).toEqual({ name: 'ew' })

    result.setValue({ name: 'solid' })

    expect(result.value()).toEqual({ name: 'solid' })
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ name: 'solid' })

    dispose()
  })

  it('setValue 支持函数式更新', () => {
    const key = uniqueKey()
    const { result, dispose } = withRoot(() => useStorage(key, 0))

    result.setValue(prev => prev + 1)
    result.setValue(prev => prev + 1)

    expect(result.value()).toBe(2)
    expect(localStorage.getItem(key)).toBe('2')

    dispose()
  })

  it('同 key 的多个实例共享值并互相同步', () => {
    const key = uniqueKey()
    const first = withRoot(() => useStorage(key, 'a'))
    const second = withRoot(() => useStorage(key, 'a'))

    first.result.setValue('b')

    expect(second.result.value()).toBe('b')

    first.dispose()
    second.dispose()
  })

  it('remove 删除存储并回落初始值', () => {
    const key = uniqueKey()
    const { result, dispose } = withRoot(() => useStorage(key, 'fallback'))

    result.setValue('changed')
    expect(localStorage.getItem(key)).not.toBeNull()

    result.remove()

    expect(result.value()).toBe('fallback')
    expect(localStorage.getItem(key)).toBeNull()

    dispose()
  })

  it('storage 选项可切换到 sessionStorage', () => {
    const key = uniqueKey()
    const { result, dispose } = withRoot(() => useStorage(key, 0, { storage: StoreType.SESSION }))

    result.setValue(3)

    expect(sessionStorage.getItem(key)).toBe('3')
    expect(localStorage.getItem(key)).toBeNull()

    sessionStorage.removeItem(key)
    dispose()
  })

  it('parse: auto 保留历史裸字符串', () => {
    const key = uniqueKey()
    localStorage.setItem(key, 'dark')

    const { result, dispose } = withRoot(() => useStorage(key, 'light', { parse: 'auto' }))

    expect(result.value()).toBe('dark')

    localStorage.removeItem(key)
    dispose()
  })

  it('raw: true 等价 parse: auto，裸字符串原样读出', () => {
    const key = uniqueKey()
    localStorage.setItem(key, 'abc123')

    const { result, dispose } = withRoot(() => useStorage(key, '', { raw: true }))

    expect(result.value()).toBe('abc123')

    localStorage.removeItem(key)
    dispose()
  })

  it('raw 模式下对象仍按 JSON 解析', () => {
    const key = uniqueKey()
    localStorage.setItem(key, JSON.stringify({ token: 'x' }))

    const { result, dispose } = withRoot(() => useStorage<Record<string, string>>(key, {}, { raw: true }))

    expect(result.value()).toEqual({ token: 'x' })

    localStorage.removeItem(key)
    dispose()
  })

  it('默认 json 模式解析失败与 beta.4 一致：回落初始值并输出 console.error', () => {
    const key = uniqueKey()
    localStorage.setItem(key, 'not-json')

    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { result, dispose } = withRoot(() => useStorage(key, 'fallback'))

    expect(result.value()).toBe('fallback')
    expect(error).toHaveBeenCalled()

    error.mockRestore()
    localStorage.removeItem(key)
    dispose()
  })

  it('silent: true 不输出 console.error，值仍回落初始值', () => {
    const key = uniqueKey()
    localStorage.setItem(key, 'not-json')

    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { result, dispose } = withRoot(() => useStorage(key, 'fallback', { silent: true }))

    expect(result.value()).toBe('fallback')
    expect(error).not.toHaveBeenCalled()

    error.mockRestore()
    localStorage.removeItem(key)
    dispose()
  })

  it('silent 只过滤解析失败日志，initialValue 里的其它错误照常输出', () => {
    const key = uniqueKey()
    localStorage.setItem(key, 'not-json')

    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { dispose } = withRoot(() =>
      useStorage(
        key,
        () => {
          console.error('boom')
          return 'fallback'
        },
        { silent: true },
      ),
    )

    expect(error).toHaveBeenCalledWith('boom')

    error.mockRestore()
    localStorage.removeItem(key)
    dispose()
  })

  it('支持模块作用域初始化（无响应式 owner）', () => {
    const key = uniqueKey()
    localStorage.setItem(key, JSON.stringify('scoped'))

    // 故意不套 createRoot，模拟模块顶部创建的全局单例
    // Deliberately outside createRoot to mimic a global singleton created at module scope
    const store = useStorage(key, '')

    expect(store.value()).toBe('scoped')

    store.setValue('next')
    expect(store.value()).toBe('next')
    expect(localStorage.getItem(key)).toBe('"next"')

    localStorage.removeItem(key)
  })
})