import { describe, expect, it } from 'vitest'
import type { MarkdownConfig } from '../types'
import { compileMarkdown } from './markdown'

const config: MarkdownConfig = {
  theme: { light: 'github-light', dark: 'github-dark' },
  containers: ['tip', 'warning', 'danger', 'details'],
  lineNumbers: false,
}

const compile = (source: string) => compileMarkdown(source, config, { file: '/content/guide/test.md' })

describe('compileMarkdown', () => {
  it('collects h2-h4 headings into the toc with slug ids', async () => {
    const { toc, blocks } = await compile(
      ['# Title', '', '## Getting started', '', '### Install', '', '#### Options', '', '##### Too deep'].join('\n'),
    )

    expect(toc).toEqual([
      { id: 'getting-started', level: 2, text: 'Getting started' },
      { id: 'install', level: 3, text: 'Install' },
      { id: 'options', level: 4, text: 'Options' },
    ])
    expect(blocks[0].type).toBe('html')
    const html = blocks.map(block => ('html' in block ? block.html : '')).join('\n')
    expect(html).toContain('id="getting-started"')
  })

  it('renders semantic containers', async () => {
    const { blocks } = await compile('::: tip Note\nUse `pnpm` here.\n:::\n')

    expect(blocks[0].type).toBe('html')
    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('custom-block tip'))
    expect(blocks[0]).toHaveProperty(
      'html',
      expect.stringContaining('<p class="custom-block-title">Note</p>'),
    )
  })

  it('renders details as native details/summary', async () => {
    const { blocks } = await compile('::: details 更多\n隐藏内容\n:::\n')
    const html = blocks.map(block => ('html' in block ? block.html : '')).join('\n')

    expect(html).toContain('<details class="custom-block details">')
    expect(html).toContain('<summary class="custom-block-title">更多</summary>')
    expect(html).toContain('隐藏内容')
    expect(html).toContain('</details>')
  })

  it('keeps nested container tags balanced', async () => {
    const { blocks } = await compile('::: tip 外层\n::: details 内层\n内容\n:::\n:::\n')
    const html = blocks.map(block => ('html' in block ? block.html : '')).join('\n')

    expect(html).toContain('<div class="custom-block tip">')
    expect(html).toContain('<p class="custom-block-title">外层</p>')
    expect(html).toContain('<details class="custom-block details">')
    expect(html).toContain('</details>')
    expect(html.indexOf('</details>')).toBeLessThan(html.lastIndexOf('</div>'))
  })

  it('renders math when markdown.math is enabled', async () => {
    const { blocks } = await compileMarkdown(
      'Inline $E=mc^2$\n\n$$\na^2 + b^2 = c^2\n$$\n',
      { ...config, math: true },
      { file: '/content/guide/math.md' },
    )
    const html = blocks.map(block => ('html' in block ? block.html : '')).join('\n')

    expect(html).toContain('class="katex"')
    expect(html).toContain('math-display')
  })

  it('highlights fenced code with shiki', async () => {
    const { blocks } = await compile('```ts\nconst answer = 42\n```\n')

    expect(blocks[0].type).toBe('code')
    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('shiki'))
    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('answer'))
  })

  it('falls back to plain text for unknown languages', async () => {
    const { blocks } = await compile('```unknown-lang\nplain\n```\n')

    expect(blocks[0].type).toBe('code')
    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('plain'))
  })

  it('compiles <Demo /> tags into demo blocks', async () => {
    const { blocks } = await compile('<Demo name="button" title="Base" since="0.0.10" />\n')

    expect(blocks).toEqual([
      { type: 'demo', name: 'button', title: 'Base', since: '0.0.10' },
    ])
  })

  it('keeps inline markdown in html blocks', async () => {
    const { blocks } = await compile('A **bold** paragraph with [a link](/guide/).\n')

    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('<strong>bold</strong>'))
    expect(blocks[0]).toHaveProperty('html', expect.stringContaining('href="/guide/"'))
  })
})