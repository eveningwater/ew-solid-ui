import { afterEach, describe, expect, it, vi } from 'vitest'
import { captureCanvas } from './captureCanvas'

const createCanvas = (blob: Blob | null) => {
  const canvas = document.createElement('canvas')
  canvas.toBlob = vi.fn((callback: BlobCallback) => callback(blob)) as never
  return canvas
}

const originalCreateObjectURL = URL.createObjectURL
const originalRevokeObjectURL = URL.revokeObjectURL

afterEach(() => {
  URL.createObjectURL = originalCreateObjectURL
  URL.revokeObjectURL = originalRevokeObjectURL
  vi.restoreAllMocks()
})

describe('captureCanvas', () => {
  it('按指定类型导出 Blob，默认 png', async () => {
    const blob = new Blob(['x'], { type: 'image/jpeg' })
    const canvas = createCanvas(blob)

    await expect(captureCanvas(canvas, { type: 'image/jpeg', quality: 0.8 })).resolves.toBe(blob)
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.8)

    const fallback = createCanvas(blob)
    await captureCanvas(fallback)
    expect(fallback.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png', undefined)
  })

  it('传入 filename 时触发下载并释放对象 URL', async () => {
    const blob = new Blob(['x'], { type: 'image/png' })
    URL.createObjectURL = vi.fn(() => 'blob:mock') as never
    URL.revokeObjectURL = vi.fn() as never
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    await captureCanvas(createCanvas(blob), { filename: 'scene.png' })

    expect(click).toHaveBeenCalledTimes(1)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock')
  })

  it('编码失败时 reject 并给出提示', async () => {
    await expect(captureCanvas(createCanvas(null))).rejects.toThrow('could not encode the canvas')
  })
})