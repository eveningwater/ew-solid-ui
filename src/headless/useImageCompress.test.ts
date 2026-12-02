import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { compressImage, useImageCompress, type UseImageCompressReturn } from './useImageCompress'

const makeFile = () => new File([new Uint8Array(12)], 'photo.png', { type: 'image/png' })

const stubBitmap = () => {
  const close = vi.fn()
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => ({ width: 3840, height: 2160, close })),
  )
  return { close }
}

const stubCanvas = () => {
  const drawImage = vi.fn()
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D)
  return { drawImage, getContext }
}

const stubToBlob = (sizeFor: (index: number, type: string) => number | null) => {
  let index = 0
  const toBlob = vi
    .spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementation((callback: BlobCallback, type?: string) => {
      const size = sizeFor(index, type ?? '')
      index += 1
      callback(size === null ? null : new Blob([new Uint8Array(size)], { type }))
    })
  return { toBlob, calls: () => index }
}

const withRoot = (fn: () => UseImageCompressReturn) => {
  let result!: UseImageCompressReturn
  const dispose = createRoot(rootDispose => {
    result = fn()
    return rootDispose
  })
  return { result, dispose }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('compressImage', () => {
  it('按长边缩放、WebP 编码并在超标时降质', async () => {
    const { close } = stubBitmap()
    const { drawImage } = stubCanvas()
    const { toBlob } = stubToBlob(index => (index === 0 ? 2 * 1024 * 1024 : 100 * 1024))

    const result = await compressImage(makeFile())

    expect(result.width).toBe(1920)
    expect(result.height).toBe(1080)
    expect(result.mime).toBe('image/webp')
    expect(result.filename).toBe('photo.webp')
    expect(result.blob.size).toBe(100 * 1024)
    expect(result.originalWidth).toBe(3840)
    expect(result.originalHeight).toBe(2160)
    expect(result.originalSize).toBe(12)
    expect(drawImage).toHaveBeenCalledTimes(1)
    expect(close).toHaveBeenCalledTimes(1)
    expect(toBlob).toHaveBeenCalledTimes(2)
  })

  it('WebP 编码失败时回落 JPEG', async () => {
    stubBitmap()
    stubCanvas()
    stubToBlob((_index, type) => (type === 'image/webp' ? null : 64 * 1024))

    const result = await compressImage(makeFile())

    expect(result.mime).toBe('image/jpeg')
    expect(result.filename).toBe('photo.jpg')
  })

  it('指定 PNG 时跳过降质循环', async () => {
    stubBitmap()
    stubCanvas()
    const { toBlob } = stubToBlob(() => 2 * 1024 * 1024)

    const result = await compressImage(makeFile(), { mimeType: 'image/png' })

    expect(result.mime).toBe('image/png')
    expect(result.filename).toBe('photo.png')
    expect(result.blob.size).toBe(2 * 1024 * 1024)
    expect(toBlob).toHaveBeenCalledTimes(1)
  })

  it('尺寸不超过长边上限时不放大', async () => {
    stubBitmap()
    stubCanvas()
    stubToBlob(() => 1024)

    const result = await compressImage(makeFile(), { maxEdge: 5000 })

    expect(result.width).toBe(3840)
    expect(result.height).toBe(2160)
  })
})

describe('useImageCompress', () => {
  it('维护 compressing / result 状态', async () => {
    stubBitmap()
    stubCanvas()
    stubToBlob(() => 1024)
    const { result, dispose } = withRoot(() => useImageCompress())

    expect(result.supported).toBe(true)
    expect(result.compressing()).toBe(false)

    const compressed = await result.compress(makeFile(), { mimeType: 'image/png' })

    expect(compressed.mime).toBe('image/png')
    expect(result.result()).toBe(compressed)
    expect(result.compressing()).toBe(false)
    expect(result.error()).toBeNull()

    result.reset()
    expect(result.result()).toBeNull()
    dispose()
  })

  it('压缩失败时抛出并写入 error', async () => {
    stubBitmap()
    const { getContext } = stubCanvas()
    stubToBlob(() => 1024)
    const { result, dispose } = withRoot(() => useImageCompress())

    getContext.mockReturnValueOnce(null)

    await expect(result.compress(makeFile())).rejects.toThrow('当前浏览器不支持图片压缩')
    expect(result.error()).toBe('当前浏览器不支持图片压缩')
    expect(result.compressing()).toBe(false)

    dispose()
  })
})