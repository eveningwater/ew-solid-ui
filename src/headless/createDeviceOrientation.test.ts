import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createDeviceOrientation,
  type DeviceOrientationOptions,
  type DeviceOrientationReturn,
} from './createDeviceOrientation'

const installConstructor = (permission?: () => Promise<string>) => {
  class DeviceOrientationEventStub {
    static requestPermission = permission
  }
  vi.stubGlobal('DeviceOrientationEvent', DeviceOrientationEventStub)
}

const emit = (values: { alpha?: number | null; beta?: number | null; gamma?: number | null }) => {
  const event = new Event('deviceorientation')
  Object.assign(event, values)
  window.dispatchEvent(event)
}

const mount = (options?: DeviceOrientationOptions) => {
  let view!: DeviceOrientationReturn
  const dispose = createRoot(root => {
    view = createDeviceOrientation(options)
    return root
  })
  return { view, dispose }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createDeviceOrientation', () => {
  it('缺少 DeviceOrientationEvent 时标记 unsupported', async () => {
    vi.stubGlobal('DeviceOrientationEvent', undefined)
    const { view, dispose } = mount()

    expect(view.supported()).toBe(false)
    expect(view.status()).toBe('unsupported')

    await view.request()
    expect(view.status()).toBe('unsupported')

    dispose()
  })

  it('授权通过后注册监听，并按 damping 平滑', async () => {
    const permission = vi.fn(() => Promise.resolve('granted'))
    installConstructor(permission)
    const { view, dispose } = mount()

    expect(view.supported()).toBe(true)
    expect(view.status()).toBe('idle')

    await view.request()
    expect(permission).toHaveBeenCalledTimes(1)
    expect(view.status()).toBe('granted')

    emit({ alpha: 90, beta: 180, gamma: 45 })
    const first = view.value()
    expect(first.alpha).toBeCloseTo(18)
    expect(first.beta).toBeCloseTo(36)
    expect(first.gamma).toBeCloseTo(9)

    emit({ alpha: 180, beta: 180, gamma: 45 })
    expect(view.value().alpha).toBeCloseTo(50.4)

    dispose()
  })

  it('damping 为 1 时不平滑', async () => {
    installConstructor(vi.fn(() => Promise.resolve('granted')))
    const { view, dispose } = mount({ damping: 1 })
    await view.request()

    emit({ alpha: 90, beta: 180, gamma: 45 })
    expect(view.value()).toEqual({ alpha: 90, beta: 180, gamma: 45 })

    dispose()
  })

  it('字段为 null 时按 0 处理', async () => {
    installConstructor(vi.fn(() => Promise.resolve('granted')))
    const { view, dispose } = mount({ damping: 1 })
    await view.request()

    emit({ alpha: null, beta: null, gamma: null })
    expect(view.value()).toEqual({ alpha: 0, beta: 0, gamma: 0 })

    dispose()
  })

  it('无 requestPermission（Android）时直接注册并置为 granted', async () => {
    installConstructor()
    const { view, dispose } = mount()

    await view.request()
    expect(view.status()).toBe('granted')

    emit({ alpha: 10 })
    expect(view.value().alpha).toBeCloseTo(2)

    dispose()
  })

  it('拒绝授权时置为 denied 且不注册监听', async () => {
    installConstructor(vi.fn(() => Promise.resolve('denied')))
    const { view, dispose } = mount()

    await view.request()
    expect(view.status()).toBe('denied')

    emit({ alpha: 90 })
    expect(view.value().alpha).toBe(0)

    dispose()
  })

  it('授权抛错时按 denied 处理', async () => {
    installConstructor(vi.fn(() => Promise.reject(new Error('blocked'))))
    const { view, dispose } = mount()

    await view.request()
    expect(view.status()).toBe('denied')

    dispose()
  })

  it('stop 移除监听并回到 idle', async () => {
    installConstructor(vi.fn(() => Promise.resolve('granted')))
    const { view, dispose } = mount({ damping: 1 })
    await view.request()
    view.stop()

    expect(view.status()).toBe('idle')
    emit({ alpha: 90 })
    expect(view.value().alpha).toBe(0)

    dispose()
  })

  it('卸载时移除监听', async () => {
    installConstructor(vi.fn(() => Promise.resolve('granted')))
    const { view, dispose } = mount({ damping: 1 })
    await view.request()
    dispose()

    emit({ alpha: 90 })
    expect(view.value().alpha).toBe(0)
  })
})