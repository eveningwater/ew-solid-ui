import { render, waitFor } from '@solidjs/testing-library'
import { QRCode } from './QRCode'

const { toDataURL } = vi.hoisted(() => ({ toDataURL: vi.fn() }))

vi.mock('qrcode', () => ({ default: { toDataURL }, toDataURL }))

const DATA_URL = 'data:image/png;base64,QRCODE'

describe('QRCode', () => {
  beforeEach(() => {
    toDataURL.mockReset()
    toDataURL.mockResolvedValue(DATA_URL)
  })

  it('生成完成前展示 loading 占位，完成后渲染图片', async () => {
    const { getByAltText, container } = render(() => <QRCode value="https://example.com" />)

    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()

    await waitFor(() => expect(getByAltText('https://example.com')).toBeTruthy())
    const img = getByAltText('https://example.com') as HTMLImageElement
    expect(img.getAttribute('src')).toBe(DATA_URL)
    expect(toDataURL).toHaveBeenCalledWith(
      'https://example.com',
      expect.objectContaining({ width: 160, margin: 2, errorCorrectionLevel: 'M' }),
    )
  })

  it('把自定义尺寸与颜色传给生成函数', async () => {
    const { getByAltText } = render(() => (
      <QRCode
        value="hello"
        size={240}
        level="H"
        margin={4}
        color="#112233"
        bgColor="#ffffff"
      />
    ))

    await waitFor(() => expect(getByAltText('hello')).toBeTruthy())
    expect(toDataURL).toHaveBeenCalledWith(
      'hello',
      expect.objectContaining({
        width: 240,
        margin: 4,
        errorCorrectionLevel: 'H',
        color: { dark: '#112233', light: '#ffffff' },
      }),
    )
  })

  it('生成失败时渲染默认降级文案', async () => {
    toDataURL.mockRejectedValue(new Error('boom'))
    const { getByText } = render(() => <QRCode value="hello" />)

    await waitFor(() => expect(getByText('二维码生成失败')).toBeTruthy())
  })

  it('生成失败时优先渲染自定义 fallback，value 为空直接降级且不调用生成函数', async () => {
    toDataURL.mockRejectedValue(new Error('boom'))
    const { getByText, unmount } = render(() => <QRCode value="hello" fallback="生成出错" />)
    await waitFor(() => expect(getByText('生成出错')).toBeTruthy())
    unmount()

    toDataURL.mockClear()
    const { getByText: getByText2 } = render(() => <QRCode value="" fallback="内容为空" />)
    expect(getByText2('内容为空')).toBeTruthy()
    expect(toDataURL).not.toHaveBeenCalled()
  })
})
