import { afterEach, describe, expect, it, vi } from 'vitest'
import { createWebGLSupport } from './createWebGLSupport'

const createCanvas = (contexts: Record<string, unknown>) => {
  const canvas = document.createElement('canvas')
  const getContext = vi.fn((type: string) => contexts[type] ?? null)
  Object.defineProperty(canvas, 'getContext', { configurable: true, value: getContext })
  return { canvas, getContext }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('createWebGLSupport', () => {
  it('优先 webgl2', () => {
    const { canvas, getContext } = createCanvas({ webgl2: {}, webgl: {} })
    const result = createWebGLSupport({ canvas: () => canvas })

    expect(result).toEqual({ supported: true, version: 2 })
    expect(getContext).toHaveBeenCalledWith('webgl2')
  })

  it('没有 webgl2 时退回 webgl', () => {
    const { canvas } = createCanvas({ webgl: {} })
    expect(createWebGLSupport({ canvas: () => canvas })).toEqual({ supported: true, version: 1 })
  })

  it('都拿不到上下文时返回 unavailable', () => {
    const { canvas } = createCanvas({})
    expect(createWebGLSupport({ canvas: () => canvas })).toEqual({
      supported: false,
      reason: 'unavailable',
    })
  })

  it('getContext 抛错时返回 unavailable', () => {
    const canvas = document.createElement('canvas')
    Object.defineProperty(canvas, 'getContext', {
      configurable: true,
      value: () => {
        throw new Error('boom')
      },
    })
    expect(createWebGLSupport({ canvas: () => canvas })).toEqual({
      supported: false,
      reason: 'unavailable',
    })
  })

  it('未传 canvas 时自行创建 canvas 探测', () => {
    const { canvas } = createCanvas({ webgl2: {} })
    vi.spyOn(document, 'createElement').mockReturnValue(canvas)

    expect(createWebGLSupport()).toEqual({ supported: true, version: 2 })
    expect(document.createElement).toHaveBeenCalledWith('canvas')
  })

  it('SSR 下返回 ssr 原因', () => {
    vi.stubGlobal('document', undefined)
    expect(createWebGLSupport()).toEqual({ supported: false, reason: 'ssr' })
  })

  it('读取纹理、renderbuffer、MSAA 与浮点渲染目标能力', () => {
    const loseContext = vi.fn()
    const gl = {
      MAX_TEXTURE_SIZE: 0x0d33,
      MAX_RENDERBUFFER_SIZE: 0x84e8,
      MAX_SAMPLES: 0x8d57,
      getParameter: vi.fn((key: number) => {
        const values: Record<number, number> = { 0x0d33: 8192, 0x84e8: 4096, 0x8d57: 4 }
        return values[key] ?? 0
      }),
      getExtension: vi.fn((name: string) => {
        if (name === 'WEBGL_lose_context') return { loseContext }
        if (name === 'EXT_color_buffer_float') return {}
        return null
      }),
    }
    const { canvas } = createCanvas({ webgl2: gl })
    vi.spyOn(document, 'createElement').mockReturnValue(canvas)

    expect(createWebGLSupport()).toMatchObject({
      supported: true,
      version: 2,
      maxTextureSize: 8192,
      maxRenderbufferSize: 4096,
      maxSamples: 4,
      floatRenderTarget: true,
    })
    expect(loseContext).toHaveBeenCalledTimes(1)
  })

  it('调用方传入 canvas 时不主动丢失上下文', () => {
    const loseContext = vi.fn()
    const gl = {
      getExtension: vi.fn((name: string) =>
        name === 'WEBGL_lose_context' ? { loseContext } : null,
      ),
    }
    const { canvas } = createCanvas({ webgl2: gl })

    createWebGLSupport({ canvas: () => canvas })

    expect(loseContext).not.toHaveBeenCalled()
  })
})