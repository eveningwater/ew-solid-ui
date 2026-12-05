import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFileView, type FileViewSource, type UseFileViewOptions, type UseFileViewReturn } from './useFileView'

const created: string[] = []
const revoked: string[] = []
const originalCreate = URL.createObjectURL
const originalRevoke = URL.revokeObjectURL

/** 等待异步读取与 URL 生成结束 / Wait for async reads and URL creation */
const flush = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

const mount = (
  source: FileViewSource | (() => FileViewSource),
  options?: UseFileViewOptions,
) => {
  let view!: UseFileViewReturn
  const dispose = createRoot(dispose => {
    view = useFileView(source, options)
    return dispose
  })
  return { view, dispose }
}

beforeEach(() => {
  created.length = 0
  revoked.length = 0
  let sequence = 0
  Object.assign(URL, {
    createObjectURL: vi.fn(() => {
      const url = `blob:mock-${++sequence}`
      created.push(url)
      return url
    }),
    revokeObjectURL: vi.fn((url: string) => {
      revoked.push(url)
    }),
  })
})

afterEach(() => {
  Object.assign(URL, { createObjectURL: originalCreate, revokeObjectURL: originalRevoke })
})

describe('useFileView', () => {
  it('File 来源按后缀判定图片并给出新标签打开的链接，卸载时回收地址', async () => {
    const file = new File(['x'], 'photo.png')
    const { view, dispose } = mount(() => file)

    expect(view.type()).toBe('image/png')
    expect(view.image()).toBe(true)
    await flush()

    expect(view.url()).toBe('blob:mock-1')
    expect(view.loading()).toBe(false)
    expect(view.link()).toEqual({
      href: 'blob:mock-1',
      target: '_blank',
      rel: 'noreferrer',
    })

    dispose()
    expect(revoked).toContain('blob:mock-1')
  })

  it('resolver 把业务标识换成原件，PDF 新标签打开', async () => {
    const resolver = vi.fn(async () => new Blob(['%PDF'], { type: 'application/pdf' }))
    const { view } = mount('db-1', { name: 'report.pdf', resolver })
    await flush()

    expect(resolver).toHaveBeenCalledWith({ source: 'db-1', name: 'report.pdf' })
    expect(view.url()).toBe('blob:mock-1')
    expect(view.type()).toBe('application/pdf')
    expect(view.link()?.target).toBe('_blank')
  })

  it('resolver 返回空表示原件丢失：url 为 null 且不报错', async () => {
    const { view } = mount('gone', { name: 'a.pdf', resolver: () => null })
    await flush()

    expect(view.url()).toBeNull()
    expect(view.loading()).toBe(false)
    expect(view.error()).toBeNull()
  })

  it('未知类型给出下载链接，文件名取展示名', async () => {
    const { view } = mount(() => new File(['x'], 'data.zip'))
    await flush()

    expect(view.link()).toEqual({ href: 'blob:mock-1', download: 'data.zip' })
  })

  it('resolver 失败时写入 error 并回调 onError', async () => {
    const failure = new Error('db failed')
    const onError = vi.fn()
    const { view } = mount('bad', { resolver: () => Promise.reject(failure), onError })
    await flush()

    expect(view.error()).toBe(failure)
    expect(onError).toHaveBeenCalledWith(failure)
    expect(view.url()).toBeNull()
    expect(view.loading()).toBe(false)
  })

  it('切换来源立即清空 url 并回收旧地址', async () => {
    const [source, setSource] = createSignal<FileViewSource>(new File(['a'], 'a.png'))
    const { view } = mount(source)
    await flush()
    expect(view.url()).toBe('blob:mock-1')

    setSource(new File(['b'], 'b.jpg'))
    expect(view.url()).toBeNull()
    await flush()

    expect(view.url()).toBe('blob:mock-2')
    expect(revoked).toContain('blob:mock-1')
  })

  it('SVG 走 data: 地址，不直接暴露 blob: URL', async () => {
    const file = new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'icon.svg', {
      type: 'image/svg+xml',
    })
    const { view } = mount(() => file)
    await flush()

    expect(view.url()?.startsWith('data:')).toBe(true)
    expect(created).toHaveLength(0)
  })

  it('toLink 与 openInTab 可接管打开策略', async () => {
    const custom = mount(() => new File(['x'], 'photo.png'), {
      toLink: ({ url }) => ({ href: url, download: 'renamed.png' }),
    })
    await flush()
    expect(custom.view.link()).toEqual({ href: 'blob:mock-1', download: 'renamed.png' })

    const download = mount(() => new File(['x'], 'photo.png'), { openInTab: () => false })
    await flush()
    expect(download.view.link()).toEqual({ href: 'blob:mock-2', download: 'photo.png' })
  })
})