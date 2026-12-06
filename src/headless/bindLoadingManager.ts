import type { AssetProgressReturn } from './createAssetProgress'

/**
 * three.js LoadingManager 的结构化子集，避免在类型层依赖 three。
 * 注意：它的 onProgress 给的是资源条数，不是字节数；onLoad 表示全部完成，不带 url。
 * A structural subset of three.js LoadingManager so the type layer never depends on three.
 * Note that onProgress reports item counts rather than bytes, and onLoad means all items finished.
 */
export interface LoadingManagerLike {
  onStart?: (url: string, itemsLoaded: number, itemsTotal: number) => void
  onLoad?: () => void
  onProgress?: (url: string, itemsLoaded: number, itemsTotal: number) => void
  onError?: (url: string) => void
}

/**
 * 把 createAssetProgress 接到 three 的 LoadingManager：
 * onStart 注册资源，onProgress 标记该资源完成，onError 标记失败，并按 itemsTotal 同步预期数量。
 * 原有回调会被保留并继续调用；返回的函数用于解绑并恢复原回调。
 * Connect createAssetProgress to three's LoadingManager: onStart registers an asset, onProgress
 * marks that asset done, onError marks it failed, and itemsTotal updates the expected count.
 * Existing callbacks are preserved and still called; the returned function unbinds and restores them.
 */
export function bindLoadingManager(
  progress: AssetProgressReturn,
  manager: LoadingManagerLike,
): () => void {
  const previous = {
    onStart: manager.onStart,
    onLoad: manager.onLoad,
    onProgress: manager.onProgress,
    onError: manager.onError,
  }

  manager.onStart = (url, itemsLoaded, itemsTotal) => {
    progress.setExpected(itemsTotal)
    progress.track(url, 0)
    previous.onStart?.(url, itemsLoaded, itemsTotal)
  }
  manager.onProgress = (url, itemsLoaded, itemsTotal) => {
    progress.setExpected(itemsTotal)
    progress.complete(url)
    previous.onProgress?.(url, itemsLoaded, itemsTotal)
  }
  manager.onError = url => {
    progress.fail(url)
    previous.onError?.(url)
  }
  manager.onLoad = () => {
    previous.onLoad?.()
  }

  return () => {
    manager.onStart = previous.onStart
    manager.onLoad = previous.onLoad
    manager.onProgress = previous.onProgress
    manager.onError = previous.onError
  }
}