import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { RichTextEditor } from './RichTextEditor'
import {
  createWangEditorAdapter,
  type RichTextAdapter,
  type RichTextAdapterContext,
  type RichTextAdapterInstance,
  type WangEditorLike,
  type WangEditorModuleLike,
} from './adapters'

/**
 * 假适配器：记录挂载参数与实例，便于断言重建、销毁与受控同步。
 * Fake adapter: records mount arguments and instances so rebuilds, destroys and
 * controlled sync can be asserted.
 */
function createFakeAdapter(name: string) {
  const instances: {
    value: string
    setValue: ReturnType<typeof vi.fn>
    setReadOnly: ReturnType<typeof vi.fn>
    destroy: ReturnType<typeof vi.fn>
  }[] = []

  const mount = vi.fn((container: HTMLElement, context: RichTextAdapterContext) => {
    const record = {
      value: context.value,
      setValue: vi.fn((next: string) => {
        record.value = next
      }),
      setReadOnly: vi.fn(),
      destroy: vi.fn(),
    }
    instances.push(record)
    const el = document.createElement('div')
    el.className = `fake-${name}`
    container.appendChild(el)
    return {
      getValue: () => record.value,
      setValue: record.setValue,
      setReadOnly: record.setReadOnly,
      destroy: () => {
        record.destroy()
        el.remove()
      },
    } satisfies RichTextAdapterInstance
  })

  return { adapter: { name, mount } as RichTextAdapter, mount, instances }
}

describe('RichTextEditor', () => {
  it('默认使用 contenteditable 适配器并暴露可访问属性', () => {
    const { getByRole, container } = render(() => (
      <RichTextEditor defaultValue="<p>你好</p>" placeholder="写点什么" ariaLabel="正文" />
    ))

    const editor = getByRole('textbox', { name: '正文' })
    expect(editor.classList.contains('ew-rich-text-editor__content')).toBe(true)
    expect(editor.getAttribute('aria-multiline')).toBe('true')
    expect(editor.getAttribute('tabindex')).toBe('0')
    expect(editor.getAttribute('data-placeholder')).toBe('写点什么')
    expect(editor.innerHTML).toBe('<p>你好</p>')
    // 同步挂载完成后不再显示 loading / The loading overlay is gone after a synchronous mount
    expect(container.querySelector('.ew-rich-text-editor__loading')).toBeNull()
  })

  it('输入时以 innerHTML 回调 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <RichTextEditor onChange={onChange} ariaLabel="正文" />)

    const editor = getByRole('textbox', { name: '正文' })
    editor.innerHTML = '<p>新内容</p>'
    fireEvent.input(editor)

    expect(onChange).toHaveBeenCalledWith('<p>新内容</p>')
  })

  it('受控 value 变化时同步到编辑器，且不回调 onChange', () => {
    const onChange = vi.fn()
    const [value, setValue] = createSignal('<p>一</p>')
    const { getByRole } = render(() => (
      <RichTextEditor value={value()} onChange={onChange} ariaLabel="正文" />
    ))

    const editor = getByRole('textbox', { name: '正文' })
    expect(editor.innerHTML).toBe('<p>一</p>')

    setValue('<p>二</p>')
    expect(editor.innerHTML).toBe('<p>二</p>')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('readOnly 切换时通过 setReadOnly 更新可编辑状态而不重建实例', () => {
    const [readOnly, setReadOnly] = createSignal(false)
    const fake = createFakeAdapter('probe')
    render(() => (
      <RichTextEditor
        adapter={fake.adapter}
        value="<p>正文</p>"
        readOnly={readOnly()}
        ariaLabel="正文"
      />
    ))

    expect(fake.mount).toHaveBeenCalledTimes(1)
    expect(fake.instances[0].setReadOnly).toHaveBeenLastCalledWith(false)

    setReadOnly(true)
    expect(fake.instances[0].setReadOnly).toHaveBeenLastCalledWith(true)
    expect(fake.mount).toHaveBeenCalledTimes(1)
  })

  it('readOnly 时默认适配器把 contenteditable 置为 false', () => {
    const [readOnly, setReadOnly] = createSignal(false)
    const { getByRole } = render(() => (
      <RichTextEditor defaultValue="<p>正文</p>" readOnly={readOnly()} ariaLabel="正文" />
    ))

    const editor = getByRole('textbox', { name: '正文' })
    expect(editor.getAttribute('contenteditable')).toBe('true')

    setReadOnly(true)
    expect(editor.getAttribute('contenteditable')).toBe('false')
    expect(editor.getAttribute('aria-readonly')).toBe('true')
  })

  it('异步挂载在卸载后才 resolve 时仍会销毁实例', async () => {
    const destroy = vi.fn()
    let resolveMount: ((instance: RichTextAdapterInstance) => void) | undefined
    const adapter: RichTextAdapter = {
      name: 'async',
      mount: () =>
        new Promise<RichTextAdapterInstance>(resolve => {
          resolveMount = resolve
        }),
    }
    const onReady = vi.fn()

    const { container, unmount } = render(() => (
      <RichTextEditor adapter={adapter} onReady={onReady} />
    ))
    expect(container.querySelector('.ew-rich-text-editor__loading')).toBeTruthy()

    unmount()
    resolveMount?.({
      getValue: () => '',
      setValue: () => {},
      destroy,
    })

    await vi.waitFor(() => expect(destroy).toHaveBeenCalledTimes(1))
    expect(onReady).not.toHaveBeenCalled()
  })

  it('adapter 变化时用当前值重建实例并重新回调 onReady', () => {
    const first = createFakeAdapter('first')
    const second = createFakeAdapter('second')
    const [value, setValue] = createSignal('<p>一</p>')
    const [adapter, setAdapter] = createSignal<RichTextAdapter>(first.adapter)
    const onReady = vi.fn()

    render(() => (
      <RichTextEditor adapter={adapter()} value={value()} onReady={onReady} />
    ))

    expect(first.mount).toHaveBeenCalledTimes(1)
    expect(first.mount.mock.calls[0][1].value).toBe('<p>一</p>')
    expect(onReady).toHaveBeenCalledTimes(1)

    setValue('<p>二</p>')
    setAdapter(second.adapter)

    expect(first.instances[0].destroy).toHaveBeenCalledTimes(1)
    expect(second.mount).toHaveBeenCalledTimes(1)
    expect(second.mount.mock.calls[0][1].value).toBe('<p>二</p>')
    expect(onReady).toHaveBeenCalledTimes(2)
  })

  it('挂载失败时渲染 errorFallback 并回调 onError', () => {
    const error = new Error('boom')
    const onError = vi.fn()
    const adapter: RichTextAdapter = {
      name: 'broken',
      mount: () => {
        throw error
      },
    }

    const { getByText, container } = render(() => (
      <RichTextEditor
        adapter={adapter}
        onError={onError}
        errorFallback={<span>自定义错误</span>}
      />
    ))

    expect(getByText('自定义错误')).toBeTruthy()
    expect(container.querySelector('.ew-rich-text-editor__loading')).toBeNull()
    expect(onError).toHaveBeenCalledWith(error)
  })
})

describe('createWangEditorAdapter', () => {
  it('串起 createEditor / createToolbar、change 事件与销毁顺序', () => {
    const onChange = vi.fn()
    const state = { html: '<p>初始</p>' }
    let changeHandler: (() => void) | undefined

    const getHtml = vi.fn(() => state.html)
    const setHtml = vi.fn((html: string) => {
      state.html = html
    })
    const editorDestroy = vi.fn()
    const editor: WangEditorLike = {
      getHtml,
      setHtml,
      destroy: editorDestroy,
      on: vi.fn((_event: 'change', handler: () => void) => {
        changeHandler = handler
      }),
      disable: vi.fn(),
      enable: vi.fn(),
    }
    const toolbarDestroy = vi.fn()
    const createEditor = vi.fn(() => editor)
    const createToolbar = vi.fn(() => ({ destroy: toolbarDestroy }))
    const module: WangEditorModuleLike = { createEditor, createToolbar }

    const adapter = createWangEditorAdapter(module)
    const container = document.createElement('div')
    const instance = adapter.mount(container, {
      value: '<p>初始</p>',
      placeholder: '写点什么',
      onChange,
    }) as RichTextAdapterInstance

    expect(createEditor).toHaveBeenCalledWith(
      expect.objectContaining({
        html: '<p>初始</p>',
        placeholder: '写点什么',
        selector: expect.any(HTMLElement),
      }),
    )
    expect(createToolbar).toHaveBeenCalledWith(
      expect.objectContaining({ editor, selector: expect.any(HTMLElement) }),
    )
    expect(container.querySelector('.ew-rich-text-editor__toolbar')).toBeTruthy()
    expect(container.querySelector('.ew-rich-text-editor__editor')).toBeTruthy()

    state.html = '<p>改动</p>'
    changeHandler?.()
    expect(onChange).toHaveBeenCalledWith('<p>改动</p>')

    instance.setValue('<p>同步</p>')
    expect(setHtml).toHaveBeenCalledWith('<p>同步</p>')
    // 值相同不重复写入 / Identical values are not written back
    instance.setValue('<p>同步</p>')
    expect(setHtml).toHaveBeenCalledTimes(1)

    instance.destroy()
    expect(toolbarDestroy).toHaveBeenCalledTimes(1)
    expect(editorDestroy).toHaveBeenCalledTimes(1)
    // 工具栏先于编辑器销毁，避免工具栏引用已销毁的编辑器
    // The toolbar is destroyed before the editor so it never points at a disposed editor
    expect(toolbarDestroy.mock.invocationCallOrder[0]).toBeLessThan(
      editorDestroy.mock.invocationCallOrder[0],
    )
    expect(container.childElementCount).toBe(0)
  })

  it('toolbar 为 false 时不创建工具栏，readOnly 时禁用编辑器', () => {
    const disable = vi.fn()
    const editor: WangEditorLike = {
      getHtml: () => '',
      setHtml: vi.fn(),
      destroy: vi.fn(),
      disable,
      enable: vi.fn(),
    }
    const createToolbar = vi.fn(() => ({ destroy: vi.fn() }))
    const module: WangEditorModuleLike = {
      createEditor: vi.fn(() => editor),
      createToolbar,
    }
    const adapter = createWangEditorAdapter(module, { toolbar: false })
    const container = document.createElement('div')

    adapter.mount(container, { value: '', readOnly: true, onChange: vi.fn() })

    expect(createToolbar).not.toHaveBeenCalled()
    expect(disable).toHaveBeenCalledTimes(1)
  })
})