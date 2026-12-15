import type { Accessor } from 'solid-js'
import {
  useStorage as useSolidStorage,
  type IStorageManager,
  type SolidStoreOptions,
  type StorageUpdater,
} from '@ew-color-picker/utils/solid'

interface UseStorageBaseOptions<T> extends SolidStoreOptions<T> {
  /**
   * 创建实例时不输出解析失败的 console.error（错误仍可从 onError 取得）。
   * 只作用于实例创建阶段的首次读取，后续跨标签页读取仍按底层实现输出。
   * Suppresses the console.error emitted when parsing fails while the instance is created
   * (the error still reaches onError). Only covers the initial read at creation time;
   * later cross-tab reads keep the upstream behaviour.
   */
  silent?: boolean
}

/**
 * `raw: true` 是 `parse: 'auto'` 的简写，二者不能同时传（类型上互斥），
 * 避免「raw 是 true 但 parse 又写了 json」这种自相矛盾的组合。
 * `raw: true` is shorthand for `parse: 'auto'`; the two are mutually exclusive in the type,
 * so combinations such as `raw: true` with `parse: 'json'` are rejected at compile time.
 */
export type UseStorageOptions<T> = UseStorageBaseOptions<T> &
  ({ raw?: false } | { raw: true; parse?: undefined })

export interface UseStorageReturn<T> {
  /** 当前值（Solid 访问器，读取即建立依赖） */
  value: Accessor<T>
  /** 写入新值，或传函数基于旧值计算 */
  setValue: (value: StorageUpdater<T>) => void
  /** 删除当前 key，值回落初始值 */
  remove: () => void
  /** 清空本库管理的所有 key */
  clear: () => void
  /** 底层存储管理器，可用于手动订阅或读取快照 */
  manager: IStorageManager<T>
}

/** 暂时屏蔽 console.error，保证 silent 时创建阶段不产生噪声 / Mutes console.error during creation so silent mode stays quiet */
const withoutConsoleError = <R>(fn: () => R): R => {
  if (typeof console === 'undefined') return fn()
  const original = console.error
  console.error = () => {}
  try {
    return fn()
  } finally {
    console.error = original
  }
}

/**
 * 把 @ew-color-picker/utils/solid 的 Solid 适配器包装成对象形式，
 * 访问器与 actions 原样透传。
 *
 * Wraps the Solid adapter from @ew-color-picker/utils/solid into an object shape and
 * passes the accessor and actions through unchanged.
 * 适配层只创建信号、不创建副作用，因此模块作用域（组件外）初始化是受支持的用法：
 * the adapter only creates signals and no computations, so initialising at module scope
 * (outside a component) is supported.
 */
export function useStorage<T>(
  key: string,
  initialValue: T | (() => T),
  options: UseStorageOptions<T> = {},
): UseStorageReturn<T> {
  const { raw, silent, ...rest } = options as UseStorageBaseOptions<T> & { raw?: boolean }
  const resolved: SolidStoreOptions<T> = raw ? { ...rest, parse: 'auto' } : rest

  const create = () => useSolidStorage<T>(key, initialValue, resolved)
  const [value, setValue, actions] = silent ? withoutConsoleError(create) : create()

  return {
    value,
    setValue,
    remove: actions.remove,
    clear: actions.clear,
    manager: actions.manager,
  }
}