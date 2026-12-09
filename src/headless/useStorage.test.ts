import { describe, expect, it } from 'vitest'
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
})