import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js'
import { isFunction } from '@ew-color-picker/utils'
import { bindScroll, createFrameScheduler } from '../utils/dom'

export interface VirtualizerOptions {
  /** 条目总数（响应式） */
  count: () => number
  /**
   * 单条高度（px）：固定高度传数字；
   * 行高不一致时传 (index) => number，内核用前缀和定位窗口
   */
  itemHeight: number | ((index: number) => number)
  /** 滚动容器；尚未渲染时返回 undefined */
  container: () => HTMLElement | undefined
  /** 窗口上下额外渲染的条目数，默认 3 */
  overscan?: number | (() => number)
}

export interface VirtualRange {
  /** 起始索引（含） */
  start: number
  /** 结束索引（不含） */
  end: number
}

export interface VirtualizerReturn {
  /** 当前需要渲染的索引窗口 */
  range: () => VirtualRange
  /** 已渲染区上下需要撑开的占位高度 */
  offset: () => { top: number; bottom: number }
  /** 全部条目的总高度 */
  totalSize: () => number
  /** 滚动到指定索引 */
  scrollToIndex: (index: number) => void
}

interface Metrics {
  /** 变高时的前缀和，长度 count + 1 */
  sums: number[] | null
  /** 固定行高 */
  height: number
  total: number
}

/** 第一个满足 sums[index] > value 的下标 */
const upperBound = (sums: number[], value: number) => {
  let low = 0
  let high = sums.length - 1
  while (low < high) {
    const middle = (low + high) >> 1
    if (sums[middle] <= value) low = middle + 1
    else high = middle
  }
  return low
}

/** 第一个满足 sums[index] >= value 的下标 */
const lowerBound = (sums: number[], value: number) => {
  let low = 0
  let high = sums.length - 1
  while (low < high) {
    const middle = (low + high) >> 1
    if (sums[middle] < value) low = middle + 1
    else high = middle
  }
  return low
}

/**
 * 虚拟滚动内核：只计算窗口，不渲染任何 DOM。
 * 固定行高走 O(1) 计算，变高走前缀和 + 二分；滚动与尺寸变化合并到下一帧。
 */
export function createVirtualizer(options: VirtualizerOptions): VirtualizerReturn {
  const [scrollTop, setScrollTop] = createSignal(0)
  const [viewport, setViewport] = createSignal(0)

  const overscan = () => {
    const value = isFunction(options.overscan) ? options.overscan() : (options.overscan ?? 3)
    return Math.max(0, value)
  }

  const metrics = createMemo<Metrics>(() => {
    const count = Math.max(0, options.count())
    const height = options.itemHeight
    if (isFunction(height)) {
      const sums = new Array<number>(count + 1)
      sums[0] = 0
      for (let index = 0; index < count; index += 1) {
        sums[index + 1] = sums[index] + Math.max(1, height(index))
      }
      return { sums, height: 0, total: sums[count] }
    }
    const unit = Math.max(1, height)
    return { sums: null, height: unit, total: count * unit }
  })

  const measure = () => {
    const element = options.container()
    if (!element) return
    setScrollTop(element.scrollTop)
    setViewport(element.clientHeight)
  }

  const scheduler = createFrameScheduler(measure)

  createEffect(() => {
    const element = options.container()
    if (!element) return
    measure()
    const unbind = bindScroll(element, scheduler.schedule, { resize: true, listenWindow: false })
    onCleanup(() => {
      unbind()
      scheduler.cancel()
    })
  })

  const range = (): VirtualRange => {
    const count = Math.max(0, options.count())
    const { sums, height } = metrics()
    const top = scrollTop()
    if (count === 0) return { start: 0, end: 0 }
    // 未测量到容器高度时至少渲染一条，保证首帧与 SSR 有内容
    const visibleHeight = Math.max(viewport(), sums ? (sums[1] ?? 1) : height)
    const extra = overscan()
    if (!sums) {
      const start = Math.min(count, Math.max(0, Math.floor(top / height) - extra))
      const end = Math.max(start, Math.min(count, Math.ceil((top + visibleHeight) / height) + extra))
      return { start, end }
    }
    const start = Math.max(0, upperBound(sums, top) - 1 - extra)
    const end = Math.min(count, Math.max(start, lowerBound(sums, top + visibleHeight) + extra))
    return { start, end }
  }

  const offset = () => {
    const { sums, height, total } = metrics()
    const { start, end } = range()
    const top = sums ? sums[start] : start * height
    return { top, bottom: Math.max(0, total - (sums ? sums[end] : end * height)) }
  }

  const totalSize = () => metrics().total

  const scrollToIndex = (index: number) => {
    const element = options.container()
    const { sums, height } = metrics()
    const top = sums ? sums[Math.max(0, Math.min(index, sums.length - 1))] : Math.max(0, index) * height
    if (!element) return
    element.scrollTop = top
    setScrollTop(top)
  }

  return { range, offset, totalSize, scrollToIndex }
}