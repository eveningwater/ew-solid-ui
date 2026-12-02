import { clamp } from '../../utils/number'

/** 分页纯函数：与组件解耦，便于独立单测 / Pure pagination helpers, decoupled from the component for unit testing */

export type PageItem = number | 'left-ellipsis' | 'right-ellipsis'

/** 总页数（最少 1 页） / Total page count (at least 1) */
export function getTotalPages(total: number, pageSize: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(pageSize) || pageSize <= 0) return 1
  return Math.max(1, Math.ceil(total / pageSize))
}

export interface BuildPageItemsOptions {
  page: number
  totalPages: number
  /** 当前页两侧各展示几个页码，默认 1 / Page buttons shown on each side of the current page, defaults to 1 */
  siblingCount?: number
}

/**
 * 生成分页按钮序列：
 * Build the page button sequence:
 * - 页数较少（siblingCount * 2 + 5 以内）时全部展示
 * - every page is shown when there are few pages (within siblingCount * 2 + 5)
 * - 否则首尾固定，中间用省略号占位
 * - otherwise the first and last pages stay fixed and ellipses fill the middle
 */
export function buildPageItems(options: BuildPageItemsOptions): PageItem[] {
  const { totalPages, siblingCount = 1 } = options
  if (totalPages <= 0) return []

  const page = clamp(options.page, 1, totalPages)
  const maxVisible = siblingCount * 2 + 5
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const start = Math.max(2, page - siblingCount)
  const end = Math.min(totalPages - 1, page + siblingCount)
  const items: PageItem[] = [1]

  if (start > 2) items.push('left-ellipsis')
  for (let current = start; current <= end; current++) items.push(current)
  if (end < totalPages - 1) items.push('right-ellipsis')

  items.push(totalPages)
  return items
}
