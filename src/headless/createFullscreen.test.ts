import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFullscreen, type FullscreenOptions, type FullscreenReturn } from './createFullscreen'

let fullscreenElement: Element | null = null
let requestFullscreen: ReturnType<typeof vi.fn>
let exitFullscreen: ReturnType<typeof vi.fn>

const define = (target: object, key: string, value: unknown) => {
  Object.defineProperty(target, key, { configurable: true, writable: true, value })
}

const mount = (
  target?: HTMLElement | (() => HTMLElement | undefined),
  options?: FullscreenOptions,
) => {
  let view!: FullscreenReturn
  const dispose = createRoot(root => {
    view = createFullscreen(target, options)
    return root
  })
  return { view, dispose }
}

beforeEach(() => {
  fullscreenElement = null
  requestFullscreen = vi.fn(() => Promise.resolve())
  exitFullscreen = vi.fn(() => Promise.resolve())
  define(document, 'fullscreenEnabled', true)
  Object.defineProperty(document, 'fullscreenElement', {
    configurable: true,
    get: () => fullscreenElement,
  })
  define(document.documentElement, 'requestFullscreen', requestFullscreen)
  define(document, 'exitFullscreen', exitFullscreen)
})

afterEach(() => {
  vi.restoreAllMocks()
  define(document, 'fullscreenEnabled', undefined)
  define(document, 'fullscreenElement', null)
  define(document.documentElement, 'requestFullscreen', undefined)
  define(document, 'exitFullscreen', undefined)
  define(document, 'webkitFullscreenEnabled', undefined)
  define(document, 'webkitFullscreenElement', undefined)
  define(document, 'webkitExitFullscreen', undefined)
})

describe('createFullscreen', () => {
  it('isSupported 读取 fullscreenEnabled', () => {
    const { view, dispose } = mount()
    expect(view.isSupported()).toBe(true)

    define(document, 'fullscreenEnabled', false)
    expect(view.isSupported()).toBe(false)

    dispose()
  })

  it('enter / exit 调用原生 API 并通过 fullscreenchange 同步状态', async () => {
    const { view, dispose } = mount()
    expect(view.isFullscreen()).toBe(false)

    await view.enter()
    expect(requestFullscreen).toHaveBeenCalledTimes(1)
    expect(view.isFullscreen()).toBe(false)

    fullscreenElement = document.documentElement
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(view.isFullscreen()).toBe(true)

    await view.exit()
    expect(exitFullscreen).toHaveBeenCalledTimes(1)
    fullscreenElement = null
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(view.isFullscreen()).toBe(false)

    dispose()
  })

  it('toggle 在全屏态调用 exit，否则调用 enter', async () => {
    const { view, dispose } = mount()

    await view.toggle()
    expect(requestFullscreen).toHaveBeenCalledTimes(1)

    fullscreenElement = document.documentElement
    document.dispatchEvent(new Event('fullscreenchange'))

    await view.toggle()
    expect(exitFullscreen).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('可指定目标元素', async () => {
    const element = document.createElement('section')
    const request = vi.fn(() => Promise.resolve())
    define(element, 'requestFullscreen', request)
    document.body.appendChild(element)

    const { view, dispose } = mount(() => element)
    await view.enter()
    expect(request).toHaveBeenCalledTimes(1)
    expect(requestFullscreen).not.toHaveBeenCalled()

    dispose()
    element.remove()
  })

  it('兼容 webkit 前缀', async () => {
    const element = document.createElement('section')
    const webkitRequest = vi.fn(() => Promise.resolve())
    const webkitExit = vi.fn(() => Promise.resolve())
    define(element, 'requestFullscreen', undefined)
    define(element, 'webkitRequestFullscreen', webkitRequest)
    define(document, 'fullscreenEnabled', undefined)
    define(document, 'webkitFullscreenEnabled', true)
    define(document, 'exitFullscreen', undefined)
    define(document, 'webkitExitFullscreen', webkitExit)
    document.body.appendChild(element)

    const { view, dispose } = mount(() => element)
    expect(view.isSupported()).toBe(true)

    await view.enter()
    expect(webkitRequest).toHaveBeenCalledTimes(1)

    fullscreenElement = null
    define(document, 'webkitFullscreenElement', element)
    document.dispatchEvent(new Event('webkitfullscreenchange'))
    expect(view.isFullscreen()).toBe(true)

    await view.exit()
    expect(webkitExit).toHaveBeenCalledTimes(1)

    dispose()
    element.remove()
  })

  it('iPhone 视频全屏：无 Fullscreen API 时回退 webkitEnterFullscreen', async () => {
    const video = document.createElement('video')
    const enterNative = vi.fn()
    const exitNative = vi.fn()
    define(video, 'requestFullscreen', undefined)
    define(video, 'webkitRequestFullscreen', undefined)
    define(video, 'webkitEnterFullscreen', enterNative)
    define(video, 'webkitExitFullscreen', exitNative)
    define(document, 'fullscreenEnabled', false)
    define(document, 'exitFullscreen', undefined)
    document.body.appendChild(video)

    const { view, dispose } = mount(() => video)
    expect(view.isSupported()).toBe(true)

    await view.enter()
    expect(enterNative).toHaveBeenCalledTimes(1)
    expect(view.isFullscreen()).toBe(true)

    await view.exit()
    expect(exitNative).toHaveBeenCalledTimes(1)
    expect(view.isFullscreen()).toBe(false)

    dispose()
    video.remove()
  })

  it('请求被浏览器拒绝时静默处理，不抛错', async () => {
    const element = document.createElement('section')
    const request = vi.fn(() => Promise.reject(new Error('denied')))
    define(element, 'requestFullscreen', request)
    document.body.appendChild(element)

    const { view, dispose } = mount(() => element)
    await expect(view.enter()).resolves.toBeUndefined()
    expect(view.isFullscreen()).toBe(false)

    dispose()
    element.remove()
  })

  it('目标元素缺失时 enter 返回 code=no-target 的 rejection', async () => {
    const element = document.createElement('section')
    document.body.appendChild(element)

    let mounted: HTMLElement | undefined = element
    const { view, dispose } = mount(() => mounted)

    await view.enter()
    expect(requestFullscreen).not.toHaveBeenCalled()

    // 目标卸载后再进入全屏，应立即失败而不是静默通过
    // Entering after the target unmounts must fail instead of silently resolving
    mounted = undefined
    await expect(view.enter()).rejects.toMatchObject({ code: 'no-target' })
    await expect(view.toggle()).rejects.toMatchObject({ code: 'no-target' })

    // 元素仍在引用中但已脱离文档 / Element still referenced but detached from the document
    const detached = document.createElement('section')
    const detachedView = mount(() => detached)
    await expect(detachedView.view.enter()).rejects.toMatchObject({ code: 'no-target' })
    detachedView.dispose()

    dispose()
    element.remove()
  })

  it('卸载后移除 fullscreenchange 监听', async () => {
    const { view, dispose } = mount()
    dispose()

    fullscreenElement = document.documentElement
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(view.isFullscreen()).toBe(false)
  })

  it('onChange 跟随 fullscreenchange 触发', async () => {
    const onChange = vi.fn()
    const { dispose } = mount(undefined, { onChange })

    fullscreenElement = document.documentElement
    document.dispatchEvent(new Event('fullscreenchange'))
    await Promise.resolve()
    expect(onChange).toHaveBeenLastCalledWith(true)

    fullscreenElement = null
    document.dispatchEvent(new Event('fullscreenchange'))
    await Promise.resolve()
    expect(onChange).toHaveBeenLastCalledWith(false)

    dispose()
  })
})