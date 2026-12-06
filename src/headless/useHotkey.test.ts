import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useHotkey, type HotkeyOptions } from './useHotkey'

const originalPlatform = navigator.platform
const originalUserAgent = navigator.userAgent

const setPlatform = (platform: string, userAgent: string) => {
  Object.defineProperty(navigator, 'platform', { configurable: true, value: platform })
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: userAgent })
}

const mount = (map: Record<string, () => void>, options?: HotkeyOptions) => {
  const dispose = createRoot(root => {
    useHotkey(map, options)
    return root
  })
  return { dispose }
}

const press = (
  init: KeyboardEventInit,
  target: EventTarget = document,
  type: 'keydown' | 'keyup' = 'keydown',
) => {
  const event = new KeyboardEvent(type, { bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}

beforeEach(() => {
  setPlatform('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
})

afterEach(() => {
  setPlatform(originalPlatform, originalUserAgent)
  document.body.innerHTML = ''
})

describe('useHotkey', () => {
  it('mod 在非 mac 平台映射 ctrl', () => {
    const handler = vi.fn()
    const { dispose } = mount({ 'mod+k': handler })

    press({ key: 'k', ctrlKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    press({ key: 'k', metaKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    press({ key: 'k' })
    expect(handler).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('mod 在 mac 平台映射 meta', () => {
    setPlatform('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    const handler = vi.fn()
    const { dispose } = mount({ 'mod+k': handler })

    press({ key: 'k', metaKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    press({ key: 'k', ctrlKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('组合键需要修饰键完全匹配，键名大小写不敏感', () => {
    const handler = vi.fn()
    const { dispose } = mount({ 'shift+d': handler })

    press({ key: 'D', shiftKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    press({ key: 'd', shiftKey: true, ctrlKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    press({ key: 'd' })
    expect(handler).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('支持 Escape / ArrowLeft 这类单键', () => {
    const escape = vi.fn()
    const left = vi.fn()
    const { dispose } = mount({ Escape: escape, ArrowLeft: left })

    press({ key: 'Escape' })
    press({ key: 'ArrowLeft' })
    expect(escape).toHaveBeenCalledTimes(1)
    expect(left).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('默认忽略输入控件内的按键，ignoreEditable 为 false 时不忽略', () => {
    const input = document.createElement('input')
    document.body.appendChild(input)
    const handler = vi.fn()
    const { dispose } = mount({ 'mod+k': handler })

    press({ key: 'k', ctrlKey: true }, input)
    expect(handler).not.toHaveBeenCalled()

    dispose()

    const second = vi.fn()
    const second_ = mount({ 'mod+k': second }, { ignoreEditable: false })
    press({ key: 'k', ctrlKey: true }, input)
    expect(second).toHaveBeenCalledTimes(1)
    second_.dispose()
  })

  it('enabled 为响应式开关', () => {
    const [enabled, setEnabled] = createSignal(false)
    const handler = vi.fn()
    const { dispose } = mount({ 'mod+k': handler }, { enabled })

    press({ key: 'k', ctrlKey: true })
    expect(handler).not.toHaveBeenCalled()

    setEnabled(true)
    press({ key: 'k', ctrlKey: true })
    expect(handler).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('可绑定到自定义元素，卸载后移除监听', () => {
    const target = document.createElement('section')
    document.body.appendChild(target)
    const handler = vi.fn()
    const { dispose } = mount({ 'mod+k': handler }, { target })

    press({ key: 'k', ctrlKey: true })
    expect(handler).not.toHaveBeenCalled()

    press({ key: 'k', ctrlKey: true }, target)
    expect(handler).toHaveBeenCalledTimes(1)

    dispose()
    press({ key: 'k', ctrlKey: true }, target)
    expect(handler).toHaveBeenCalledTimes(1)

    target.remove()
  })

  it('preventDefault 与 keyup 事件', () => {
    const handler = vi.fn()
    const { dispose } = mount(
      { 'mod+k': handler },
      { event: 'keyup', preventDefault: true },
    )

    const keydown = press({ key: 'k', ctrlKey: true })
    expect(handler).not.toHaveBeenCalled()

    const keyup = press({ key: 'k', ctrlKey: true }, document, 'keyup')
    expect(handler).toHaveBeenCalledTimes(1)
    expect(keyup.defaultPrevented).toBe(true)
    expect(keydown.defaultPrevented).toBe(false)

    dispose()
  })
})