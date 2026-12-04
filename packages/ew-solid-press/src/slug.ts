/**
 * 标题锚点：搜索结果与渲染出的 heading id 必须一致。
 * Heading id and search anchors must stay in sync.
 */
export const slugify = (input: string, index: number): string => {
  const slug = input
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
  return slug || `section-${index + 1}`
}

/**
 * 同一页面内重复标题要生成唯一锚点（如 fixes、fixes-1），搜索索引与渲染结果必须一致。
 * Duplicate headings on one page get unique anchors (fixes, fixes-1) so search and rendering agree.
 */
export const createSlugger = (): ((input: string, index: number) => string) => {
  const seen = new Map<string, number>()
  return (input, index) => {
    const base = slugify(input, index)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return count === 0 ? base : `${base}-${count}`
  }
}