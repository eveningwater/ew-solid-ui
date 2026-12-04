import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { resolveConfig } from '../config/schema'
import { compileMarkdown } from '../plugin/markdown'
import { createContentPlugin } from './content'
import type { DocsConfig } from '../types'

const roots: string[] = []

const createRoot = (): string => {
  const root = mkdtempSync(join(tmpdir(), 'ew-press-content-plugin-'))
  roots.push(root)
  for (const dir of ['content/en', 'content/zh']) mkdirSync(join(root, dir), { recursive: true })
  return root
}

const docs: DocsConfig = {
  title: 'Docs',
  base: '/docs/',
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
  },
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const render = async (source: string, file = '/content/en/examples/playground.md'): Promise<string> => {
  const root = createRoot()
  const config = resolveConfig(docs, root)
  const plugin = createContentPlugin({ components: { PlaygroundEntry: { href: '/playground.html' } } })
  plugin.configResolved?.(config)
  const { blocks } = await compileMarkdown(source, {}, { file, plugins: [plugin] })
  return blocks.map(block => ('html' in block ? block.html : '')).join('')
}

describe('createContentPlugin', () => {
  it('rewrites relative, absolute and index links to base-prefixed paths', async () => {
    const html = await render(
      [
        '[Install](installation.md)',
        '',
        '[Getting started](./getting-started.md)',
        '',
        '[Home](../index.md)',
        '',
        '[Playground](/playground.html)',
        '',
        '[External](https://example.com/a.md)',
        '',
        '[Anchor](#usage)',
      ].join('\n'),
    )

    expect(html).toContain('href="/docs/examples/installation"')
    expect(html).toContain('href="/docs/examples/getting-started"')
    expect(html).toContain('href="/docs/"')
    expect(html).toContain('href="/docs/playground.html"')
    expect(html).toContain('href="https://example.com/a.md"')
    expect(html).toContain('href="#usage"')
  })

  it('rewrites relative image sources', async () => {
    const html = await render('![Preview](./images/demo.png)')
    expect(html).toContain('src="/docs/examples/images/demo.png"')
  })

  it('resolves links against chapter index pages', async () => {
    const html = await render('[Concept](./concepts.md)', '/content/en/guide/index.md')
    expect(html).toContain('href="/docs/guide/concepts"')
  })

  it('replaces legacy components with static links', async () => {
    const html = await render('<PlaygroundEntry label="Open the Playground" />')
    expect(html).toContain(
      '<a class="ew-content-link" href="/docs/playground.html">Open the Playground</a>',
    )
  })
})