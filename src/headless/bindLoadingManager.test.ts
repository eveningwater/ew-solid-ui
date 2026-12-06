import { createRoot } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { createAssetProgress, type AssetProgressReturn } from './createAssetProgress'
import { bindLoadingManager, type LoadingManagerLike } from './bindLoadingManager'

const mount = () => {
  let view!: AssetProgressReturn
  const dispose = createRoot(root => {
    view = createAssetProgress()
    return root
  })
  return { view, dispose }
}

describe('bindLoadingManager', () => {
  it('按资源条数推进进度，itemsTotal 作为预期数量', () => {
    const { view } = mount()
    const manager: LoadingManagerLike = {}
    bindLoadingManager(view, manager)

    manager.onStart!('a.glb', 0, 2)
    expect(view.progress()).toBe(0)

    manager.onProgress!('a.glb', 1, 2)
    expect(view.progress()).toBe(50)
    expect(view.done()).toBe(false)

    manager.onStart!('b.ktx2', 1, 2)
    manager.onProgress!('b.ktx2', 2, 2)
    expect(view.progress()).toBe(100)
    expect(view.done()).toBe(true)

    manager.onLoad!()
    expect(view.done()).toBe(true)
  })

  it('onError 标记失败且不判定完成', () => {
    const { view } = mount()
    const manager: LoadingManagerLike = {}
    bindLoadingManager(view, manager)

    manager.onStart!('broken.glb', 0, 1)
    manager.onError!('broken.glb')

    expect(view.failed()).toBe(true)
    expect(view.done()).toBe(false)
    expect(view.progress()).toBe(0)
  })

  it('保留原有回调并在解绑后恢复', () => {
    const { view } = mount()
    const onStart = vi.fn()
    const onProgress = vi.fn()
    const onError = vi.fn()
    const onLoad = vi.fn()
    const manager: LoadingManagerLike = { onStart, onProgress, onError, onLoad }

    const unbind = bindLoadingManager(view, manager)
    manager.onStart!('a.glb', 0, 1)
    manager.onProgress!('a.glb', 1, 1)
    manager.onLoad!()

    expect(onStart).toHaveBeenCalledWith('a.glb', 0, 1)
    expect(onProgress).toHaveBeenCalledWith('a.glb', 1, 1)
    expect(onLoad).toHaveBeenCalledTimes(1)

    unbind()
    expect(manager.onStart).toBe(onStart)
    expect(manager.onProgress).toBe(onProgress)
    expect(manager.onError).toBe(onError)
    expect(manager.onLoad).toBe(onLoad)
  })
})