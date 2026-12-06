import { describe, expect, it, vi } from 'vitest'
import { createEwCodeEditorAdapter, type CodeEditorAdapterInstance } from './adapters'

const mountAdapter = (language?: string) => {
  const container = document.createElement('div')
  const onChange = vi.fn()
  const adapter = createEwCodeEditorAdapter({ url: 'https://example.com/editor' })
  const instance = adapter.mount(container, {
    value: 'const a = 1',
    language,
    onChange,
  }) as CodeEditorAdapterInstance
  const iframe = container.querySelector('iframe')!
  const post = vi.fn()
  Object.defineProperty(iframe, 'contentWindow', {
    configurable: true,
    value: { postMessage: post },
  })
  return { container, onChange, instance, iframe, post }
}

describe('createEwCodeEditorAdapter', () => {
  it('ready 后发送初始代码，change 回传并更新 getValue', () => {
    const { container, onChange, instance, post } = mountAdapter('typescript')
    expect((container.querySelector('iframe') as HTMLIFrameElement).src).toContain('embed=true')

    window.dispatchEvent(new MessageEvent('message', { data: { type: 'ready' } }))
    expect(post).toHaveBeenCalledWith([{ type: 'js', content: 'const a = 1' }], '*')

    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: 'ew-code-editor:change',
          files: { html: '', css: '', js: 'const b = 2' },
        },
      }),
    )
    expect(onChange).toHaveBeenCalledWith('const b = 2')
    expect(instance.getValue()).toBe('const b = 2')

    instance.destroy()
  })

  it('language 为 html 时映射到 html 编辑区', () => {
    const { instance, post } = mountAdapter('html')
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'ready' } }))
    expect(post).toHaveBeenCalledWith([{ type: 'html', content: 'const a = 1' }], '*')
    instance.destroy()
  })

  it('ready 前的 setValue 只记录，握手后统一发送', () => {
    const { instance, post } = mountAdapter('typescript')
    instance.setValue('const c = 3')
    expect(post).not.toHaveBeenCalled()

    window.dispatchEvent(new MessageEvent('message', { data: { type: 'ready' } }))
    expect(post).toHaveBeenCalledWith([{ type: 'js', content: 'const c = 3' }], '*')
    expect(instance.getValue()).toBe('const c = 3')

    instance.destroy()
  })

  it('readOnly 通过协议下发', () => {
    const { instance, post } = mountAdapter('typescript')
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'ready' } }))
    instance.setReadOnly?.(true)
    expect(post).toHaveBeenCalledWith(
      { type: 'ew-code-editor:readonly', value: true },
      '*',
    )
    instance.destroy()
  })

  it('destroy 移除监听与 iframe', () => {
    const { container, onChange, instance } = mountAdapter('typescript')
    instance.destroy()
    expect(container.querySelector('iframe')).toBeNull()

    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'ew-code-editor:change', files: { js: 'const d = 4' } },
      }),
    )
    expect(onChange).not.toHaveBeenCalled()
  })
})