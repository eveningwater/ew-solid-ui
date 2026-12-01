import { describe, expect, it } from 'vitest'
import { render, screen } from '@solidjs/testing-library'
import { Markdown } from './Markdown'

describe('Markdown', () => {
  it('渲染标题、段落、列表与行内样式', () => {
    const { container } = render(() => (
      <Markdown content={'# 标题\n\n正文 **加粗** 和 `代码`\n\n- 一\n- 二'} />
    ))

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('标题')
    expect(container.querySelector('strong')?.textContent).toBe('加粗')
    expect(container.querySelector('.ew-markdown__code')?.textContent).toBe('代码')
    expect(container.querySelectorAll('li').length).toBe(2)
  })

  it('图片与代码块可以通过 components 替换渲染', () => {
    render(() => (
      <Markdown
        content={'![说明](/cover.png)\n\n```ts\nconst a = 1\n```'}
        components={{
          image: ({ src, alt }) => (
            <figure data-testid="custom-image">
              {alt}:{src}
            </figure>
          ),
          code: ({ code, lang }) => (
            <pre data-testid="custom-code">
              {lang}:{code}
            </pre>
          ),
        }}
      />
    ))

    expect(screen.getByTestId('custom-image').textContent).toBe('说明:/cover.png')
    expect(screen.getByTestId('custom-code').textContent).toBe('ts:const a = 1')
  })

  it('渲染表格与外部链接', () => {
    const { container } = render(() => (
      <Markdown content={'| 名称 | 值 |\n| --- | --- |\n| a | 1 |\n\n[站点](https://example.com)'} />
    ))

    expect(container.querySelectorAll('td').length).toBe(2)
    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('https://example.com')
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('默认不执行原始 HTML', () => {
    const { container } = render(() => <Markdown content={'<div onclick="x()">html</div>'} />)

    expect(container.querySelector('div[onclick]')).toBeNull()
    expect(container.textContent).toContain('<div')
  })
})
