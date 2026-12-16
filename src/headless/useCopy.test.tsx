import { render } from '@solidjs/testing-library'
import { toast } from '../components/toast'
import { useCopy, type UseCopyOptions, type UseCopyReturn } from './useCopy'

const copyTextMock = vi.hoisted(() => vi.fn(() => Promise.resolve(true)))

vi.mock('@ew-color-picker/utils', async () => {
  const actual =
    await vi.importActual<typeof import('@ew-color-picker/utils')>('@ew-color-picker/utils')
  return { ...actual, copyText: copyTextMock }
})

/** 在组件内挂载 hook，保证 onCleanup 可用 / Mount the hook inside a component so onCleanup is available */
const setup = (options: UseCopyOptions = {}) => {
  let api!: UseCopyReturn
  render(() => {
    api = useCopy(options)
    return <span />
  })
  return api
}

describe('useCopy', () => {
  beforeEach(() => {
    copyTextMock.mockClear()
    vi.restoreAllMocks()
  })

  it('复制成功后进入 copied 状态并回调 onCopied', async () => {
    const onCopied = vi.fn()
    const api = setup({ onCopied })

    await expect(api.copy('文案')).resolves.toBe(true)

    expect(copyTextMock).toHaveBeenCalledWith('文案')
    expect(api.copied()).toBe(true)
    expect(onCopied).toHaveBeenCalledWith('文案')
  })

  it('默认不弹提示，feedback 为 true 时用语言包文案', async () => {
    const success = vi.spyOn(toast, 'success')

    const silent = setup()
    await silent.copy('文案')
    expect(success).not.toHaveBeenCalled()

    const loud = setup({ feedback: true })
    await loud.copy('文案')
    expect(success).toHaveBeenCalledWith('已复制')
  })

  it('feedback 支持自定义文案，并与 onCopied 共存', async () => {
    const success = vi.spyOn(toast, 'success')
    const onCopied = vi.fn()

    const api = setup({ feedback: { message: '已复制链接' }, onCopied })
    await api.copy('https://example.com')

    expect(success).toHaveBeenCalledWith('已复制链接')
    expect(onCopied).toHaveBeenCalledWith('https://example.com')
  })

  it('复制失败时不进入 copied 状态也不提示', async () => {
    const success = vi.spyOn(toast, 'success')
    copyTextMock.mockResolvedValueOnce(false)

    const api = setup({ feedback: true })
    await expect(api.copy('文案')).resolves.toBe(false)

    expect(api.copied()).toBe(false)
    expect(success).not.toHaveBeenCalled()
  })
})