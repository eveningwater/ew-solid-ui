import { describe, expect, it } from 'vitest'
import { createSearchEngine, createSnippet, tokenize } from './search'
import type { SearchDoc } from '../types'

const docs: SearchDoc[] = [
  {
    id: 'root:/api/events',
    path: '/api/events',
    locale: 'root',
    title: 'Events',
    text: 'Every instance has its own event bus and emits destroy and change events.',
  },
  {
    id: 'zh:/zh/guide',
    path: '/zh/guide',
    locale: 'zh',
    title: '项目介绍',
    text: '颜色选择器支持透明度调节，可以自由切换主题。',
  },
]

describe('search engine', () => {
  it('matches body text instead of titles only', () => {
    const engine = createSearchEngine(docs)
    expect(engine.search('event bus').map(hit => hit.id)).toContain('root:/api/events')
    expect(engine.search('destroy').map(hit => hit.id)).toContain('root:/api/events')
    expect(engine.search('透明度').map(hit => hit.id)).toContain('zh:/zh/guide')
  })

  it('segments CJK text into words', () => {
    expect(tokenize('颜色选择器支持透明度调节')).toEqual(
      expect.arrayContaining(['颜色', '透明度']),
    )
  })

  it('builds a snippet around the first match', () => {
    const snippet = createSnippet(docs[0].text, 'destroy', 10)
    expect(snippet).toContain('destroy')
    expect(snippet.startsWith('…')).toBe(true)
  })

  it('falls back to the head of the text when nothing matches', () => {
    expect(createSnippet('short text', 'missing')).toBe('short text')
  })
})