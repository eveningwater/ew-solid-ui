import { createRoot } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import {
  createAssetProgress,
  type AssetProgressOptions,
  type AssetProgressReturn,
} from './createAssetProgress'

const mount = (options?: AssetProgressOptions) => {
  let view!: AssetProgressReturn
  const dispose = createRoot(root => {
    view = createAssetProgress(options)
    return root
  })
  return { view, dispose }
}

describe('createAssetProgress', () => {
  it('按字节聚合进度，全部完成后触发一次 onComplete', () => {
    const onProgress = vi.fn()
    const onComplete = vi.fn()
    const { view } = mount({ total: 2, onProgress, onComplete })

    view.track('albedo', 100, 100)
    expect(view.progress()).toBe(50)

    view.track('normal', 50, 100)
    expect(view.progress()).toBe(75)

    view.track('normal', 100, 100)
    expect(view.progress()).toBe(100)
    expect(view.done()).toBe(true)
    expect(onProgress).toHaveBeenLastCalledWith(100)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('字节数未知时按完成数量收敛', () => {
    const { view } = mount({ total: 2 })

    view.complete('model')
    expect(view.progress()).toBe(50)
    expect(view.done()).toBe(false)

    view.complete('texture')
    expect(view.progress()).toBe(100)
    expect(view.done()).toBe(true)
  })

  it('失败标记与 onError 生效，且不会判定完成', () => {
    const onError = vi.fn()
    const { view } = mount({ onError })

    view.fail('glb', new Error('404'))

    expect(view.failed()).toBe(true)
    expect(view.done()).toBe(false)
    expect(onError).toHaveBeenCalledWith(expect.any(Error), 'glb')
  })

  it('complete 可补最终字节数并同步 loaded / total', () => {
    const { view } = mount()

    view.complete('texture', 2048)

    expect(view.total()).toBe(2048)
    expect(view.loaded()).toBe(2048)
    expect(view.done()).toBe(true)
  })

  it('reset 清空记录并重新允许 onComplete', () => {
    const onComplete = vi.fn()
    const { view } = mount({ onComplete })

    view.complete('model')
    expect(view.done()).toBe(true)

    view.reset()
    expect(view.progress()).toBe(0)
    expect(view.done()).toBe(false)
    expect(view.failed()).toBe(false)

    view.complete('model')
    expect(onComplete).toHaveBeenCalledTimes(2)
  })
})