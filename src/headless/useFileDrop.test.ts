import { createRoot, createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { useFileDrop, type UseFileDropReturn } from './useFileDrop'

const flush = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

const dragEvent = (type: string, files: File[] = [], types = files.length ? ['Files'] : []) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'dataTransfer', { value: { types, files } })
  return event
}

const mount = (options?: Parameters<typeof useFileDrop>[0]) => {
  let view!: UseFileDropReturn
  const dispose = createRoot(dispose => {
    view = useFileDrop(options)
    return dispose
  })
  return { view, dispose }
}

describe('useFileDrop', () => {
  it('拖入文件进入拖拽态，松手回调文件并复位', async () => {
    const onDrop = vi.fn()
    const { view, dispose } = mount({ onDrop })
    await flush()
    const file = new File(['x'], 'a.png')

    document.dispatchEvent(dragEvent('dragenter', [file]))
    expect(view.dragging()).toBe(true)

    document.dispatchEvent(dragEvent('drop', [file]))
    expect(view.dragging()).toBe(false)
    expect(onDrop).toHaveBeenCalledWith([file])

    dispose()
  })

  it('非文件拖拽被忽略，dragover 只有文件才 preventDefault', async () => {
    const onDrop = vi.fn()
    const { view, dispose } = mount({ onDrop })
    await flush()

    const text = dragEvent('dragover', [], ['text/plain'])
    document.dispatchEvent(text)
    expect(text.defaultPrevented).toBe(false)
    document.dispatchEvent(dragEvent('dragenter', [], ['text/plain']))
    expect(view.dragging()).toBe(false)
    document.dispatchEvent(dragEvent('drop', [], ['text/plain']))
    expect(onDrop).not.toHaveBeenCalled()

    const file = dragEvent('dragover', [new File(['x'], 'a.png')])
    document.dispatchEvent(file)
    expect(file.defaultPrevented).toBe(true)

    dispose()
  })

  it('子元素之间来回移动时用深度计数保持拖拽态', async () => {
    const { view, dispose } = mount()
    await flush()
    const child = document.createElement('div')
    document.body.appendChild(child)
    const file = new File(['x'], 'a.png')

    document.dispatchEvent(dragEvent('dragenter', [file]))
    child.dispatchEvent(dragEvent('dragenter', [file]))
    child.dispatchEvent(dragEvent('dragleave', [file]))
    expect(view.dragging()).toBe(true)

    document.dispatchEvent(dragEvent('dragleave', [file]))
    expect(view.dragging()).toBe(false)

    child.remove()
    dispose()
  })

  it('关闭监听后不再响应，setHandler 可替换回调', async () => {
    const [enabled, setEnabled] = createSignal(false)
    const first = vi.fn()
    const { view, dispose } = mount({ enabled, onDrop: first })
    await flush()
    const file = new File(['x'], 'a.png')

    document.dispatchEvent(dragEvent('drop', [file]))
    expect(first).not.toHaveBeenCalled()

    const second = vi.fn()
    view.setHandler(second)
    setEnabled(true)
    await flush()
    document.dispatchEvent(dragEvent('drop', [file]))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith([file])

    dispose()
  })

  it('可指定监听目标，卸载后移除监听', async () => {
    const target = document.createElement('section')
    document.body.appendChild(target)
    const onDrop = vi.fn()
    const { dispose } = mount({ onDrop, target })
    await flush()
    const file = new File(['x'], 'a.png')

    document.dispatchEvent(dragEvent('drop', [file]))
    expect(onDrop).not.toHaveBeenCalled()
    target.dispatchEvent(dragEvent('drop', [file]))
    expect(onDrop).toHaveBeenCalledWith([file])

    dispose()
    onDrop.mockClear()
    target.dispatchEvent(dragEvent('drop', [file]))
    expect(onDrop).not.toHaveBeenCalled()

    target.remove()
  })
})