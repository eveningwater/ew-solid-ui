import { render, fireEvent } from '@solidjs/testing-library'
import { EWImage } from './EWImage'

const SRC = 'https://example.com/a.png'

describe('EWImage', () => {
  it('渲染图片并同步 alt / src / lazy', () => {
    const { getByAltText } = render(() => <EWImage src={SRC} alt="示例图片" lazy={false} />)
    const img = getByAltText('示例图片') as HTMLImageElement

    expect(img.getAttribute('src')).toBe(SRC)
    expect(img.getAttribute('loading')).toBe('eager')
  })

  it('empty 时渲染占位文案', () => {
    const { getByText, container } = render(() => <EWImage empty />)
    expect(getByText('图')).toBeTruthy()
    expect(container.querySelector('img')).toBeNull()
  })

  it('加载失败且无兜底图时展示占位文案', () => {
    const { getByAltText, getByText } = render(() => <EWImage src={SRC} alt="示例图片" />)

    fireEvent.error(getByAltText('示例图片'))
    expect(getByText('图')).toBeTruthy()
  })

  it('加载失败时切换到 fallback 图片', () => {
    const FALLBACK = 'https://example.com/fallback.png'
    const { getByAltText } = render(() => (
      <EWImage src={SRC} fallback={FALLBACK} alt="示例图片" />
    ))

    fireEvent.error(getByAltText('示例图片'))
    const img = getByAltText('示例图片') as HTMLImageElement
    expect(img.getAttribute('src')).toBe(FALLBACK)
  })
})
