import { describe, expect, it } from 'vitest'
import { compileMarkdown } from './markdown'
import {
  applyExtendRoutes,
  applyTransformHtml,
  runBuildEnd,
  runBuildStart,
  sortPlugins,
} from './plugins'
import type { DocsPlugin, MarkdownConfig, ResolvedDocsConfig, RouteRecord } from '../types'

const config = (plugins: DocsPlugin[]): ResolvedDocsConfig => ({ plugins } as ResolvedDocsConfig)

const route = (path: string): RouteRecord => ({
  path,
  locale: 'root',
  layout: 'doc',
  file: `/content${path === '/' ? '/index' : path}.md`,
})

describe('docs plugins', () => {
  it('orders plugins by enforce and keeps declaration order', () => {
    const names = sortPlugins([
      { name: 'normal' },
      { name: 'post', enforce: 'post' },
      { name: 'pre-1', enforce: 'pre' },
      { name: 'pre-2', enforce: 'pre' },
    ]).map(plugin => plugin.name)

    expect(names).toEqual(['pre-1', 'pre-2', 'normal', 'post'])
  })

  it('chains extendRoutes', () => {
    const plugin: DocsPlugin = {
      name: 'extra-route',
      extendRoutes: routes => [...routes, route('/extra')],
    }

    expect(applyExtendRoutes(config([plugin]), [route('/')]).map(item => item.path)).toEqual([
      '/',
      '/extra',
    ])
  })

  it('chains transformHtml in order', () => {
    const plugins: DocsPlugin[] = [
      { name: 'append-path', transformHtml: (html, ctx) => `${html}${ctx.path}` },
      { name: 'append-bang', transformHtml: html => `${html}!` },
    ]

    expect(applyTransformHtml(config(plugins), '<html>', '/guide')).toBe('<html>/guide!')
  })

  it('runs build hooks in order', async () => {
    const calls: string[] = []
    const plugins: DocsPlugin[] = [
      { name: 'end', buildEnd: () => void calls.push('end') },
      { name: 'start', buildStart: () => void calls.push('start') },
    ]

    await runBuildStart(config(plugins))
    await runBuildEnd(config(plugins), { outDir: '/dist', routes: 1 })

    expect(calls).toEqual(['start', 'end'])
  })

  it('lets a plugin extend markdown-it', async () => {
    const markdown: MarkdownConfig = {
      theme: { light: 'github-light', dark: 'github-dark' },
      containers: [],
      lineNumbers: false,
    }
    const upper: DocsPlugin = {
      name: 'upper',
      markdownIt: md => {
        md.core.ruler.push('uppercase', state => {
          for (const token of state.tokens) {
            for (const child of token.children ?? []) {
              if (child.type === 'text') child.content = child.content.toUpperCase()
            }
          }
        })
      },
    }

    const compiled = await compileMarkdown('hello press', markdown, {
      file: '/index.md',
      plugins: [upper],
    })

    expect(compiled.code).toContain('HELLO PRESS')
  })
})