import { render, fireEvent } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { EWImage } from './EWImage'

const viewerOptions: Record<string, unknown>[] = []

vi.mock('ew-viewer', () => ({
  default: class {
    constructor(options: Record<string, unknown>) {
      viewerOptions.push(options)
    }
    viewImage() {}
    destroy() {}
  },
}))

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

  it('plain 形态下 class 落到原生 img，id 与 data-* 一并透传', () => {
    const { container } = render(() => (
      <EWImage plain src={SRC} alt="原图" class="cell" id="cover" data-kind="plain" />
    ))
    const img = container.querySelector('img') as HTMLImageElement

    expect(img.classList.contains('cell')).toBe(true)
    expect(img.id).toBe('cover')
    expect(img.getAttribute('data-kind')).toBe('plain')
  })

  it('previewMode="minimal" 把极简模式透传给预览层', () => {
    const { getByAltText } = render(() => (
      <EWImage src={SRC} alt="示例图片" previewMode="minimal" />
    ))

    fireEvent.click(getByAltText('示例图片'))

    const options = viewerOptions.at(-1)
    expect(options?.mode).toBe('minimal')
    expect(options?.img).toEqual([SRC])
  })

  it('默认预览模式为 default', () => {
    const { getByAltText } = render(() => <EWImage src={SRC} alt="示例图片" />)

    fireEvent.click(getByAltText('示例图片'))

    expect(viewerOptions.at(-1)?.mode).toBe('default')
  })

  it('普通形态下 id 与 data-* 落到根容器', () => {
    const { container } = render(() => (
      <EWImage src={SRC} alt="示例图片" id="cover" data-kind="card" />
    ))
    const root = container.firstElementChild as HTMLElement

    expect(root.id).toBe('cover')
    expect(root.getAttribute('data-kind')).toBe('card')
  })
})
