import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'

/**
 * 轻量数据缓存：
 * - 相同 key 并发请求自动去重
 * - staleTime 内直接复用缓存（SWR 思路：先给旧数据，再后台刷新）
 * - invalidateQueries('users') 批量失效并让活跃查询重新拉取
 */
interface CacheEntry {
  data: unknown
  updatedAt: number
  error?: unknown
}

const cache = new Map<string, CacheEntry>()
const pending = new Map<string, Promise<unknown>>()
const listeners = new Map<string, Set<() => void>>()

function subscribe(key: string, listener: () => void) {
  const set = listeners.get(key) ?? new Set()
  set.add(listener)
  listeners.set(key, set)
}

function unsubscribe(key: string, listener: () => void) {
  const set = listeners.get(key)
  if (!set) return
  set.delete(listener)
  if (set.size === 0) listeners.delete(key)
}

/** 批量失效：按 key 前缀删除缓存，并通知活跃查询立即重新请求 */
export function invalidateQueries(prefix: string) {
  for (const key of [...cache.keys()]) {
    if (key.startsWith(prefix)) cache.delete(key)
  }
  for (const [key, set] of listeners) {
    if (!key.startsWith(prefix)) continue
    for (const listener of [...set]) listener()
  }
}

export function getCached<T>(key: string): T | undefined {
  return cache.get(key)?.data as T | undefined
}

function runFetch<T>(key: string, fetcher: (key: string) => Promise<T>, staleTime: number) {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.updatedAt < staleTime) {
    return Promise.resolve(cached.data as T)
  }

  const inflight = pending.get(key)
  if (inflight) return inflight as Promise<T>

  const promise = fetcher(key)
    .then(data => {
      cache.set(key, { data, updatedAt: Date.now() })
      pending.delete(key)
      return data
    })
    .catch(error => {
      pending.delete(key)
      cache.set(key, { data: cached?.data, updatedAt: cached?.updatedAt ?? 0, error })
      throw error
    })

  pending.set(key, promise)
  return promise
}

export interface QueryOptions {
  /** 缓存有效期（ms），默认 20s；传 0 表示每次都重新请求 */
  staleTime?: number
  /** 为 false 时暂停请求 */
  enabled?: Accessor<boolean>
}

export interface QueryResult<T> {
  data: Accessor<T | undefined>
  loading: Accessor<boolean>
  error: Accessor<unknown>
  /** 忽略缓存重新请求 */
  refresh: () => void
  /** 本地更新数据（乐观更新用） */
  mutate: (value: T) => void
}

export function createQuery<T>(
  keySource: Accessor<string>,
  fetcher: (key: string) => Promise<T>,
  options: QueryOptions = {},
): QueryResult<T> {
  const [data, setData] = createSignal<T>()
  const [loading, setLoading] = createSignal(false)
  const [error, setError] = createSignal<unknown>()

  let current = keySource()
  let version = 0
  const staleTime = options.staleTime ?? 20_000

  const load = async (key: string, force = false) => {
    if (!key) return
    const startedAt = ++version
    const cached = cache.get(key)
    if (cached?.data !== undefined) setData(() => cached.data as T)
    if (!cached || force) setLoading(true)
    setError(undefined)

    try {
      const value = await runFetch(key, fetcher, force ? 0 : staleTime)
      if (startedAt !== version || current !== key) return
      setData(() => value)
    } catch (err) {
      if (startedAt !== version || current !== key) return
      setError(err)
    } finally {
      if (startedAt === version && current === key) setLoading(false)
    }
  }

  createEffect(() => {
    const key = keySource()
    const enabled = options.enabled ? options.enabled() : true
    current = key

    if (!key || !enabled) {
      setData(() => undefined)
      setLoading(false)
      return
    }

    const cached = cache.get(key)
    if (cached?.data !== undefined) setData(() => cached.data as T)
    void load(key)

    const listener = () => void load(key, true)
    subscribe(key, listener)
    onCleanup(() => unsubscribe(key, listener))
  })

  return {
    data,
    loading,
    error,
    refresh: () => void load(current, true),
    mutate: (value: T) => {
      setData(() => value)
      cache.set(current, { data: value, updatedAt: Date.now() })
    },
  }
}