import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { render } from '@solidjs/testing-library'
import { CodeEditor } from './CodeEditor'
import {
  createMonacoAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterInstance,
  type MonacoEditorLike,
  type MonacoLike,
} from './adapters'

describe('CodeEditor', () => {
  it('默认嵌入 ew-code-editor iframe', () => {
    const { container } = render(() => (
      <CodeEditor defaultValue="const answer = 42" ariaLabel="代码" />
    ))

    const iframe = container.querySelector('iframe') as HTMLIFrameElement
    expect(iframe).not.toBeNull()
    expect(iframe.classList.contains('ew-code-editor__iframe')).toBe(true)
    expect(iframe.title).toBe('代码')
    expect(iframe.src).toContain('embed=true')
    expect(container.querySelector('textarea')).toBeNull()
  })

  it('适配器回调触发 onChange', () => {
    const onChange = vi.fn()
    let emit: (value: string) => void = () => {}
    const adapter: CodeEditorAdapter = {
      name: 'probe',
      mount: (_container, context) => {
        emit = context.onChange
        return {
          getValue: () => context.value,
          setValue: () => {},
          destroy: () => {},
        }
      },
    }
    render(() => <CodeEditor adapter={adapter} onChange={onChange} />)

    emit('let a = 1')
    expect(onChange).toHaveBeenCalledWith('let a = 1')
  })

  it('受控 value 变化时同步到编辑器，且不回调 onChange', () => {
    const onChange = vi.fn()
    const setValue = vi.fn()
    const adapter: CodeEditorAdapter = {
      name: 'probe',
      mount: (_container, context) => ({
        getValue: () => context.value,
        setValue,
        destroy: () => {},
      }),
    }
    const [value, setValueSignal] = createSignal('v1')
    render(() => <CodeEditor adapter={adapter} value={value()} onChange={onChange} />)

    setValueSignal('v2')
    expect(setValue).toHaveBeenCalledWith('v2')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('language / theme 变化时优先调用实例方法', () => {
    const setLanguage = vi.fn()
    const setTheme = vi.fn()
    const adapter: CodeEditorAdapter = {
      name: 'probe',
      mount: () => ({
        getValue: () => '',
        setValue: () => {},
        setLanguage,
        setTheme,
        destroy: () => {},
      }),
    }
    const [language, setLanguageSignal] = createSignal('typescript')
    const [theme, setThemeSignal] = createSignal('light')

    render(() => (
      <CodeEditor adapter={adapter} language={language()} theme={theme()} />
    ))

    expect(setLanguage).not.toHaveBeenCalled()

    setLanguageSignal('javascript')
    expect(setLanguage).toHaveBeenLastCalledWith('javascript')
    expect(setTheme).not.toHaveBeenCalled()

    setThemeSignal('vs-dark')
    expect(setTheme).toHaveBeenLastCalledWith('vs-dark')
  })
})

describe('createMonacoAdapter', () => {
  it('传递创建参数、转发内容变化、同步语言主题并在销毁时释放订阅', () => {
    const state = { value: 'const a = 1' }
    const listeners: (() => void)[] = []
    const disposeSubscription = vi.fn()

    const getValue = vi.fn(() => state.value)
    const setValue = vi.fn((next: string) => {
      state.value = next
    })
    const updateOptions = vi.fn()
    const layout = vi.fn()
    const dispose = vi.fn()
    const getModel = vi.fn(() => ({ id: 'model-1' }))
    const editor: MonacoEditorLike = {
      getValue,
      setValue,
      onDidChangeModelContent: vi.fn((listener: () => void) => {
        listeners.push(listener)
        return { dispose: disposeSubscription }
      }),
      updateOptions,
      focus: vi.fn(),
      layout,
      dispose,
      getModel,
    }

    const create = vi.fn((_container: HTMLElement, _options: Record<string, unknown>) => editor)
    const setModelLanguage = vi.fn()
    const setTheme = vi.fn()
    const monaco: MonacoLike = { editor: { create, setModelLanguage, setTheme } }

    const adapter = createMonacoAdapter(monaco, { wordWrap: 'on' })
    const container = document.createElement('div')
    const onChange = vi.fn()
    const instance = adapter.mount(container, {
      value: 'const a = 1',
      language: 'typescript',
      theme: 'vs-dark',
      readOnly: true,
      ariaLabel: '代码',
      onChange,
    }) as CodeEditorAdapterInstance

    expect(create).toHaveBeenCalledWith(
      container,
      expect.objectContaining({
        value: 'const a = 1',
        language: 'typescript',
        theme: 'vs-dark',
        readOnly: true,
        minimap: { enabled: false },
        automaticLayout: false,
        wordWrap: 'on',
        ariaLabel: '代码',
      }),
    )
    expect(listeners).toHaveLength(1)

    state.value = 'const b = 2'
    listeners[0]()
    expect(onChange).toHaveBeenCalledWith('const b = 2')

    instance.setValue('const c = 3')
    expect(setValue).toHaveBeenCalledWith('const c = 3')
    // 值相同不重复写入 / Identical values are not written back
    instance.setValue('const c = 3')
    expect(setValue).toHaveBeenCalledTimes(1)

    instance.setLanguage?.('javascript')
    expect(setModelLanguage).toHaveBeenCalledWith({ id: 'model-1' }, 'javascript')
    expect(updateOptions).toHaveBeenCalledWith({ language: 'javascript' })

    instance.setTheme?.('light')
    expect(setTheme).toHaveBeenCalledWith('light')

    instance.setReadOnly?.(false)
    expect(updateOptions).toHaveBeenCalledWith({ readOnly: false })

    instance.layout?.()
    expect(layout).toHaveBeenCalledTimes(1)

    instance.destroy()
    expect(disposeSubscription).toHaveBeenCalledTimes(1)
    expect(dispose).toHaveBeenCalledTimes(1)
  })
})