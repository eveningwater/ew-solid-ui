import { createRoot } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import {
  createDisposeScope,
  type DisposeScopeOptions,
  type DisposeScopeReturn,
} from './createDisposeScope'

const mount = (options?: DisposeScopeOptions) => {
  let view!: DisposeScopeReturn
  const dispose = createRoot(root => {
    view = createDisposeScope(options)
    return root
  })
  return { view, dispose }
}

describe('createDisposeScope', () => {
  it('按加入顺序的逆序释放，且 dispose 幂等', () => {
    const calls: string[] = []
    const { view } = mount()

    view.add(() => calls.push('first'), { dispose: () => calls.push('second') })
    view.dispose()

    expect(calls).toEqual(['second', 'first'])
    expect(view.disposed()).toBe(true)

    view.dispose()
    expect(calls).toHaveLength(2)
  })

  it('释放后新增的资源立即释放', () => {
    const calls: string[] = []
    const { view } = mount()

    view.dispose()
    view.add(() => calls.push('late'))

    expect(calls).toEqual(['late'])
  })

  it('单个资源失败不影响其余释放，并回调 onError', () => {
    const onError = vi.fn()
    const calls: string[] = []
    const { view } = mount({ onError })

    view.add(
      () => calls.push('first'),
      () => {
        throw new Error('dispose failed')
      },
      () => calls.push('last'),
    )
    view.dispose()

    expect(calls).toEqual(['last', 'first'])
    expect(onError).toHaveBeenCalledWith(expect.any(Error), expect.any(Function))
  })
})