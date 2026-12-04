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