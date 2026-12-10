import { createSignal, type Accessor } from 'solid-js'
import { isFunction } from '@ew-color-picker/utils'

/** 可释放对象或释放函数 / A disposable object or a dispose function */
export type DisposableLike = { dispose: () => void } | (() => void)

export interface DisposeScopeOptions {
  /** 单个资源释放失败时回调，默认忽略并继续释放其余资源 / Called when one resource fails to dispose; others keep disposing */
  onError?: (error: unknown, item: DisposableLike) => void
}

export interface DisposeScopeReturn {
  /** 收集资源；作用域已释放时立即释放传入项 / Collect resources; items passed after disposal are disposed immediately */
  add: (...items: Array<DisposableLike | null | undefined | false>) => void
  /** 按加入顺序的逆序释放全部资源，幂等 / Dispose everything in reverse order, idempotently */
  dispose: () => void
  /** 是否已经释放 / Whether the scope has been disposed */
  disposed: Accessor<boolean>
}

/**
 * 资源释放作用域：统一收集 renderer、composer、geometry、material、texture 等，
 * 卸载时一把释放，避免漏掉 WebGL 资源。按加入顺序逆序释放，重复调用无副作用。
 * A disposal scope that collects renderers, composers, geometries, materials and textures
 * so they can be released in one call. Items are disposed in reverse order and dispose is idempotent.
 */
export function createDisposeScope(options: DisposeScopeOptions = {}): DisposeScopeReturn {
  const items = new Set<DisposableLike>()
  const [disposed, setDisposed] = createSignal(false)

  const run = (item: DisposableLike) => {
    try {
      if (isFunction(item)) item()
      else item.dispose()
    } catch (error) {
      options.onError?.(error, item)
    }
  }

  const add = (...next: Array<DisposableLike | null | undefined | false>) => {
    for (const item of next) {
      if (!item) continue
      if (disposed()) {
        run(item)
        continue
      }
      items.add(item)
    }
  }

  const dispose = () => {
    if (disposed()) return
    const pending = Array.from(items).reverse()
    items.clear()
    setDisposed(true)
    for (const item of pending) run(item)
  }

  return { add, dispose, disposed }
}