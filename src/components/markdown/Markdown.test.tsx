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

  it('行内数学与引用可以通过 components 替换', () => {
    render(() => (
      <Markdown
        content={'质能方程 $E=mc^2$ 与 \\(a+b\\)，参考[1]和[^2]。'}
        components={{
          mathInline: ({ value }) => <span data-testid="math-inline">{value}</span>,
          citation: ({ index }) => <sup data-testid="citation">{index}</sup>,
        }}
      />
    ))

    expect(screen.getAllByTestId('math-inline').map(node => node.textContent)).toEqual([
      'E=mc^2',
      'a+b',
    ])
    expect(screen.getAllByTestId('citation').map(node => node.textContent)).toEqual(['1', '2'])
  })

  it('块级数学支持 $$ 与 \\[ 两种写法', () => {
    const { container } = render(() => (
      <Markdown
        content={'$$\na^2 + b^2 = c^2\n$$\n\n\\[\nx = 1\n\\]'}
        components={{
          mathBlock: ({ value }) => <pre data-testid="math-block">{value}</pre>,
        }}
      />
    ))

    expect(screen.getAllByTestId('math-block').map(node => node.textContent)).toEqual([
      'a^2 + b^2 = c^2',
      'x = 1',
    ])
    expect(container.querySelector('p')).toBeNull()
  })

  it('代码块中的 $ 不会被当成公式，未传渲染器时保留原文', () => {
    const { container } = render(() => (
      <Markdown
        content={'```\n$not-math$\n```\n\n价格 $5 和 $10'}
        components={{ mathInline: ({ value }) => <i>{value}</i> }}
      />
    ))

    expect(container.querySelector('code')?.textContent).toBe('$not-math$')
    expect(container.querySelector('i')).toBeNull()
    expect(container.textContent).toContain('价格 $5 和 $10')
  })

  it('根节点透传其余属性并合并 class', () => {
    render(() => (
      <Markdown
        content="正文"
        class="custom-markdown"
        id="article-body"
        data-testid="markdown-root"
        style={{ color: 'red' }}
      />
    ))

    const root = screen.getByTestId('markdown-root')
    expect(root.classList.contains('ew-markdown')).toBe(true)
    expect(root.classList.contains('custom-markdown')).toBe(true)
    expect(root.id).toBe('article-body')
    expect(root.getAttribute('style')).toContain('color: red')
  })

  it('默认不执行原始 HTML', () => {
    const { container } = render(() => <Markdown content={'<div onclick="x()">html</div>'} />)

    expect(container.querySelector('div[onclick]')).toBeNull()
    expect(container.textContent).toContain('<div')
  })
})
