import { StoreType, useStorage } from 'ew-solid-ui/headless'

type StorageKind = 'session' | 'local'

function storageOf(kind: StorageKind): Storage | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return undefined
  }
}

/**
 * 页面状态持久化：筛选条件、页码等放到 sessionStorage，
 * 刷新或切回页签时能恢复；需要跨会话保留时传 'local'。
 * 响应式读写、跨标签同步与隐私模式降级都交给 ew-responsive-store。
 */
export function usePersistedState<T>(
  key: string,
  initial: T,
  kind: StorageKind = 'session',
) {
  const store = useStorage<T>(key, initial, {
    storage: kind === 'local' ? StoreType.LOCAL : StoreType.SESSION,
  })

  return [store.value, store.setValue] as const
}

export function readStorage<T>(key: string, fallback: T, kind: StorageKind = 'local'): T {
  const storage = storageOf(kind)
  if (!storage) return fallback
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T, kind: StorageKind = 'local') {
  const storage = storageOf(kind)
  if (!storage) return
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}