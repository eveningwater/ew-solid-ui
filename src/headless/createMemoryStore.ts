import {
  createEffect,
  createRoot,
  createSignal,
  getOwner,
  onCleanup,
  type Accessor,
  type Setter,
} from 'solid-js'
import { isFunction } from '@ew-color-picker/utils'
import { devWarn } from '../utils/logger'

/** 订阅选项 / Subscription options */
export interface MemoryStoreOptions {
  /** 订阅时是否立即回调一次，默认 true / Call the listener once on subscribe; defaults to true */
  immediate?: boolean
}

/**
 * 内存状态容器：状态可跨模块读写，读取 `state` 上的属性会自动建立响应式依赖。
 * In-memory store: readable and writable across modules; reading a property on `state` tracks it.
 * 状态本身是普通对象，可以安全地交给 IndexedDB、JSON.stringify 或结构化克隆。
 * The underlying value is a plain object, safe for IndexedDB, JSON.stringify and structured clone.
 */
export interface MemoryStore<T extends object> {
  /**
   * 读取即订阅，只对顶层属性生效；不要在组件外长期持有它做快照。
   * Reading tracks the top-level key; never keep it around as a snapshot outside a reactive scope.
   */
  readonly state: T

  /** 组件外读取当前状态（普通对象快照） / Read the current plain-object snapshot outside a reactive scope */
  getState(): T

  /**
   * 浅合并更新，支持函数式更新；返回 null / undefined / 空对象时不通知。
   * Shallow merge with an optional updater; null / undefined / empty patches do not notify.
   */
  setState(update: Partial<T> | ((state: T) => Partial<T> | null | undefined)): void

  /** 整体替换状态，会删除旧对象里不存在的 key / Replace the whole state, dropping keys absent from next */
  replaceState(next: T): void

  /** 订阅更新，返回可重复调用的取消函数 / Subscribe to updates; returns an idempotent unsubscriber */
  subscribe(listener: (state: T) => void, options?: MemoryStoreOptions): () => void
}

/** 单个顶层 key 的版本信号 / Version signal for one top-level key */
type FieldSignal = [Accessor<number>, Setter<number>]

/**
 * 创建跨模块的内存状态。
 * Creates an in-memory store shared across modules.
 *
 * 只做第一层合并，嵌套对象需要整体替换；读取 `state.foo` 只订阅 `foo`，
 * 修改其他字段不会触发这个依赖。
 * Merging is shallow, so nested objects must be replaced as a whole; reading `state.foo` tracks
 * `foo` only, and updating other fields will not re-run that dependency.
 */
export function createMemoryStore<T extends object>(initial: T): MemoryStore<T> {
  let current = initial

  /** 订阅用的全局版本，任何非空更新都会 +1 / Global version bumped by every non-empty update */
  const [version, setVersion] = createSignal(0)
  /** 结构版本，key 增删或整体替换时 +1，供 Object.keys / 展开运算追踪 / Structural version for ownKeys and spreads */
  const [keys, setKeys] = createSignal(0)
  /** 每个顶层 key 独立一个版本信号，保证字段级触发 / One version signal per top-level key for field-level updates */
  const fields = new Map<PropertyKey, FieldSignal>()

  const fieldSignal = (key: PropertyKey): FieldSignal => {
    let signal = fields.get(key)
    if (!signal) {
      signal = createSignal(0)
      fields.set(key, signal)
    }
    return signal
  }

  const bumpField = (key: PropertyKey) => fieldSignal(key)[1](value => value + 1)

  const bumpAll = () => {
    fields.forEach(([, write]) => {
      write(value => value + 1)
    })
    setKeys(value => value + 1)
    setVersion(value => value + 1)
  }

  const state = new Proxy({} as T, {
    get(_, key) {
      fieldSignal(key)[0]()
      return Reflect.get(current, key)
    },
    ownKeys() {
      keys()
      return Reflect.ownKeys(current)
    },
    getOwnPropertyDescriptor(_, key) {
      keys()
      return Reflect.getOwnPropertyDescriptor(current, key)
    },
    has(_, key) {
      keys()
      return Reflect.has(current, key)
    },
    set(_, key) {
      devWarn(`state 是只读的，请用 setState / replaceState 更新（key: ${String(key)}）`)
      return false
    },
  })

  const setState: MemoryStore<T>['setState'] = update => {
    const patch = (isFunction(update) ? update(current) : update) as
      | Partial<T>
      | null
      | undefined
    if (!patch) return

    const changed = Reflect.ownKeys(patch)
    if (changed.length === 0) return

    const previousKeyCount = Reflect.ownKeys(current).length
    current = { ...current, ...patch }

    if (Reflect.ownKeys(current).length !== previousKeyCount) setKeys(value => value + 1)
    changed.forEach(bumpField)
    setVersion(value => value + 1)
  }

  const replaceState: MemoryStore<T>['replaceState'] = next => {
    current = next
    bumpAll()
  }

  const subscribe: MemoryStore<T>['subscribe'] = (listener, options) => {
    const immediate = options?.immediate ?? true
    let first = true

    const dispose = createRoot(dispose => {
      createEffect(() => {
        version()
        const isFirst = first
        first = false
        if (isFirst && !immediate) return
        listener(state)
      })
      return dispose
    })

    // 组件或 root 内订阅时随 owner 一起清理；返回的取消函数仍可重复调用
    if (getOwner()) onCleanup(dispose)

    return () => dispose()
  }

  return {
    state,
    getState: () => current,
    setState,
    replaceState,
    subscribe,
  }
}