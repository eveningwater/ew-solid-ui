import { createRoot, createSignal, type Accessor } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useThrottleMarkdownRender } from './useThrottleMarkdownRender'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const flush = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

describe('useThrottleMarkdownRender', () => {
  it('关闭节流时直接返回最新内容', async () => {
    const [content, setContent] = createSignal('a')
    const [enabled, setEnabled] = createSignal(false)
    let output!: Accessor<string>
    const dispose = createRoot(dispose => {
      output = useThrottleMarkdownRender(content, enabled)
      return dispose
    })

    expect(output()).toBe('a')
    setContent('ab')
    await flush()
    expect(output()).toBe('ab')

    setEnabled(true)
    await flush()
    expect(output()).toBe('ab')
    dispose()
  })

  it('连续输入不会留下旧定时器把内容写回旧值', async () => {
    vi.useFakeTimers()
    const [content, setContent] = createSignal('a')
    let output!: Accessor<string>
    const dispose = createRoot(dispose => {
      output = useThrottleMarkdownRender(content)
      return dispose
    })

    setContent('ab')
    await flush()
    setContent('abc')
    await flush()
    await vi.advanceTimersByTimeAsync(2000)
    await flush()
    expect(output()).toBe('abc')

    dispose()
  })
})