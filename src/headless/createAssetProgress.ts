import { createSignal, type Accessor } from 'solid-js'

export interface AssetProgressOptions {
  /** 预期资源总数，用于字节数未知时按数量收敛 / Expected asset count, used to converge when byte sizes are unknown */
  total?: number
  /** 进度变化（0-100）时触发 / Fired when the rounded progress changes */
  onProgress?: (progress: number) => void
  /** 单个资源失败时触发 / Fired when a single asset fails */
  onError?: (error: unknown, id: string) => void
  /** 全部资源完成时触发一次 / Fired once when every asset is done */
  onComplete?: () => void
}

export interface AssetProgressReturn {
  /** 聚合进度（0-100）/ Aggregated progress from 0 to 100 */
  progress: Accessor<number>
  /** 已加载字节数（仅统计提供了 total 的资源）/ Loaded bytes across assets that reported a total */
  loaded: Accessor<number>
  /** 总字节数（仅统计提供了 total 的资源）/ Total bytes across assets that reported a total */
  total: Accessor<number>
  /** 是否全部完成 / Whether every tracked asset is done */
  done: Accessor<boolean>
  /** 是否出现过失败 / Whether any asset has failed */
  failed: Accessor<boolean>
  /** 更新预期资源数，用于 LoadingManager 等运行时才拿到总数的场景 / Update the expected asset count when the total is only known at runtime */
  setExpected: (count: number) => void
  /** 更新某个资源的加载进度 / Update the progress of one asset */
  track: (id: string, loaded: number, total?: number) => void
  /** 标记某个资源完成，可补最终字节数 / Mark one asset as done, optionally with its final size */
  complete: (id: string, size?: number) => void
  /** 标记某个资源失败 / Mark one asset as failed */
  fail: (id: string, error?: unknown) => void
  /** 清空全部记录并复位状态 / Clear every record and reset the state */
  reset: () => void
}

interface AssetEntry {
  loaded: number
  total: number
  done: boolean
  failed: boolean
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

/**
 * 聚合多个资源的加载进度，输出 0-100 的百分比与完成状态。
 * 资源可来自 fetch、GLTFLoader、图片解码或任意异步任务；字节总量未知时按完成数量收敛。
 * Aggregate loading progress across assets into a 0-100 percentage and completion state.
 * Assets can come from fetch, GLTFLoader, image decoding or any async task; when byte sizes are
 * unknown the percentage converges by completed count instead.
 */
export function createAssetProgress(options: AssetProgressOptions = {}): AssetProgressReturn {
  const [progress, setProgress] = createSignal(0)
  const [loaded, setLoaded] = createSignal(0)
  const [total, setTotal] = createSignal(0)
  const [done, setDone] = createSignal(false)
  const [failed, setFailed] = createSignal(false)

  const entries = new Map<string, AssetEntry>()
  let completedOnce = false
  let expectedCount = Math.max(0, options.total ?? 0)

  const ensure = (id: string) => {
    let entry = entries.get(id)
    if (!entry) {
      entry = { loaded: 0, total: 0, done: false, failed: false }
      entries.set(id, entry)
    }
    return entry
  }

  /** 单个资源的完成比例；失败恒为 0，有总字节时按字节，否则按完成标记 / Per-asset ratio; failed is always 0, otherwise by bytes when known or by the done flag */
  const ratio = (entry: AssetEntry) => {
    if (entry.failed) return 0
    return entry.total > 0 ? Math.min(1, entry.loaded / entry.total) : entry.done ? 1 : 0
  }

  const apply = () => {
    let ratioSum = 0
    let loadedBytes = 0
    let totalBytes = 0
    let allDone = entries.size > 0

    entries.forEach(entry => {
      ratioSum += ratio(entry)
      if (entry.total > 0) {
        loadedBytes += entry.loaded
        totalBytes += entry.total
      }
      if (!entry.done) allDone = false
    })

    const expected = Math.max(expectedCount, entries.size)
    const next = expected > 0 ? clampPercent(Math.round((ratioSum / expected) * 100)) : 0

    setLoaded(loadedBytes)
    setTotal(totalBytes)

    if (next !== progress()) {
      setProgress(next)
      options.onProgress?.(next)
    }

    const nextDone = next >= 100 && allDone
    if (nextDone !== done()) setDone(nextDone)
    if (nextDone && !completedOnce) {
      completedOnce = true
      options.onComplete?.()
    }
  }

  const track = (id: string, nextLoaded: number, nextTotal?: number) => {
    const entry = ensure(id)
    entry.failed = false
    entry.loaded = Math.max(0, nextLoaded)
    if (nextTotal !== undefined) entry.total = Math.max(0, nextTotal)
    if (entry.total > 0) entry.loaded = Math.min(entry.loaded, entry.total)
    entry.done = entry.total > 0 && entry.loaded >= entry.total
    apply()
  }

  const complete = (id: string, size?: number) => {
    const entry = ensure(id)
    entry.failed = false
    if (size !== undefined) entry.total = Math.max(entry.total, Math.max(0, size))
    entry.loaded = Math.max(entry.loaded, entry.total)
    entry.done = true
    apply()
  }

  const fail = (id: string, error?: unknown) => {
    const entry = ensure(id)
    entry.failed = true
    entry.done = false
    setFailed(true)
    options.onError?.(error, id)
    apply()
  }

  const setExpected = (count: number) => {
    expectedCount = Math.max(0, count)
    apply()
  }

  const reset = () => {
    entries.clear()
    completedOnce = false
    expectedCount = Math.max(0, options.total ?? 0)
    setProgress(0)
    setLoaded(0)
    setTotal(0)
    setDone(false)
    setFailed(false)
  }

  return { progress, loaded, total, done, failed, setExpected, track, complete, fail, reset }
}