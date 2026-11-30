import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Watermark } from './Watermark'

describe('Watermark', () => {
  it('渲染子内容与水印图层', () => {
    const { getByText, container } = render(() => (
      <Watermark text="内部资料">
        <div>正文内容</div>
      </Watermark>
    ))

    getByText('正文内容')
    const layer = container.querySelector('[aria-hidden="true"]')
    expect(layer).toBeTruthy()
  })

  it('支持多行文本与全屏模式', () => {
    const { getByText, container } = render(() => (
      <Watermark text={['餐小满', '内部资料']} fullscreen gap={[90, 90]} opacity={0.16}>
        <div>多行水印内容</div>
      </Watermark>
    ))

    getByText('多行水印内容')
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1)
  })

  it('不传内容时只渲染水印图层', () => {
    const { container } = render(() => <Watermark text="DRAFT" />)

    expect(container.querySelector('.ew-watermark')).toBeTruthy()
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })
})
