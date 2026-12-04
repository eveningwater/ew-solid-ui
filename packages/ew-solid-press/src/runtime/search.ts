import MiniSearch from 'minisearch'
import type { SearchDoc } from '../types'

interface SegmentResult {
  segment: string
  isWordLike?: boolean
}

type SegmenterLike = {
  segment(input: string): Iterable<SegmentResult>
}

type SegmenterCtor = new (
  locales?: string | string[],
  options?: { granularity?: 'grapheme' | 'word' | 'sentence' },
) => SegmenterLike

/**
 * 搜索分词：优先用 Intl.Segmenter 按词切分（中文等无空格语言也能命中），
 * 不支持时退回按字母 / 数字 / 汉字边界切分。
 * Tokenize with Intl.Segmenter so languages without spaces (Chinese) match by word,
 * and fall back to letter/digit/CJK boundaries.
 */
const Segmenter = (Intl as unknown as { Segmenter?: SegmenterCtor }).Segmenter
const wordSegmenter = Segmenter ? new Segmenter(undefined, { granularity: 'word' }) : undefined

export const tokenize = (text: string): string[] => {
  const normalized = text.toLowerCase()
  if (wordSegmenter) {
    const tokens: string[] = []
    for (const segment of wordSegmenter.segment(normalized)) {
      if (segment.isWordLike) tokens.push(segment.segment)
    }
    return tokens
  }
  return normalized.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

/**
 * 构建本地搜索索引；标题权重高于正文。
 * 重复 id 会让 MiniSearch 直接抛错，这里先去重，避免一个坏条目拖垮整个搜索。
 * Duplicate ids make MiniSearch throw, so dedupe first.
 */
export const createSearchEngine = (docs: SearchDoc[]): MiniSearch<SearchDoc> => {
  const index = new MiniSearch<SearchDoc>({
    fields: ['title', 'titles', 'text'],
    storeFields: ['title', 'titles', 'path', 'locale'],
    tokenize,
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 3, titles: 2 } },
  })
  const seen = new Set<string>()
  index.addAll(docs.filter(doc => (seen.has(doc.id) ? false : seen.add(doc.id))))
  return index
}

/**
 * 截取命中关键词附近的正文，供搜索结果展示，避免结果只剩标题、看起来像导航。
 * Build a snippet around the first matched term so results show body context, not just titles.
 */
export const createSnippet = (text: string, query: string, radius = 48): string => {
  const source = text.replace(/\s+/g, ' ').trim()
  if (!source) return ''
  const terms = tokenize(query).filter(term => term.length > 1)
  const lower = source.toLowerCase()
  let at = -1
  for (const term of terms) {
    const index = lower.indexOf(term)
    if (index >= 0) {
      at = index
      break
    }
  }
  if (at < 0) return source.length > radius * 2 ? `${source.slice(0, radius * 2)}…` : source
  const start = Math.max(0, at - radius)
  const end = Math.min(source.length, at + radius * 2)
  return `${start > 0 ? '…' : ''}${source.slice(start, end)}${end < source.length ? '…' : ''}`
}