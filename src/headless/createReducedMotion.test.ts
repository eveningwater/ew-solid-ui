import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createReducedMotion } from './createReducedMotion'

type ChangeListener = (event: MediaQueryListEvent) => void

let listeners: ChangeListener[] = []
let matches = false

const install = (initial: boolean) => {
  matches = initial
  listeners = []
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return matches
    },
    addEventListener: (_type: string, listener: ChangeListener) => listeners.push(listener),
    removeEventListener: (_type: string, listener: ChangeListener) => {
      listeners = listeners.filter(item => item !== listener)
    },
  }))
}

const change = (next: boolean) => {
  matches = next
  for (const listener of listeners) listener({ matches: next } as MediaQueryListEvent)
}

const mount = (defaultValue?: boolean) => {
  let accessor!: ReturnType<typeof createReducedMotion>
  const dispose = createRoot(root => {
    accessor = createReducedMotion(defaultValue)
    return root
  })
  return { accessor, dispose }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createReducedMotion', () => {
  it('读取 matchMedia 的 matches', () => {
    install(true)
    const { accessor, dispose } = mount()
    expect(accessor()).toBe(true)
    dispose()
  })

  it('监听 change 事件并更新', () => {
    install(false)
    const { accessor, dispose } = mount()
    expect(accessor()).toBe(false)

    change(true)
    expect(accessor()).toBe(true)

    change(false)
    expect(accessor()).toBe(false)

    dispose()
  })

  it('卸载后移除监听', () => {
    install(false)
    const { accessor, dispose } = mount()
    dispose()

    expect(listeners).toHaveLength(0)
    change(true)
    expect(accessor()).toBe(false)
  })

  it('缺少 matchMedia 时返回默认值', () => {
    vi.stubGlobal('matchMedia', undefined)
    const { accessor, dispose } = mount(true)
    expect(accessor()).toBe(true)
    dispose()
  })

  it('SSR 下返回默认值', () => {
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('document', undefined)
    const { accessor, dispose } = mount(false)
    expect(accessor()).toBe(false)
    dispose()
  })
})