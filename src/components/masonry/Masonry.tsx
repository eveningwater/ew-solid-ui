import {
  For,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  type JSX,
} from 'solid-js'
import { cn } from '../../utils/cn'
import { createFrameScheduler } from '../../utils/dom'
import { createElementSize } from '../../headless/createElementSize'

export type MasonryBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
export type MasonryKey = string | number
/** 间距：固定值，或按断点取值 / Gap: a fixed value or per-breakpoint values */
export type MasonryGap = number | Partial<Record<MasonryBreakpoint, number>>

export interface MasonryItem<T = unknown> {
  /** 唯一标识，缺省用数组下标 / Unique key, defaults to the array index */
  key?: MasonryKey
  /** 固定所在列（从 0 开始），不传则放入当前最矮的列 / Pin to a column (0-based); falls back to the shortest column */
  column?: number
  /** 固定高度；不传时测量真实渲染高度 / Fixed height; measured from the DOM when omitted */
  height?: number
  /** 卡片内容，优先级高于 itemRender / Card content, takes precedence over itemRender */
  children?: JSX.Element
  /** 业务数据，交给 itemRender 渲染 / Business data, rendered by itemRender */
  data?: T
}

/** 兼容旧写法：直接传元素时按 children 处理 / Legacy form: raw elements are treated as children */
export type MasonryItemInput<T = unknown> = MasonryItem<T> | JSX.Element

export type MasonryLayoutItem<T = unknown> = MasonryItem<T> & {
  key: MasonryKey
  column: number
}

export interface MasonryClassNames {
  root?: string
  item?: string
}

export interface MasonryStyles {
  root?: JSX.CSSProperties
  item?: JSX.CSSProperties
}

/** 语义化 class / style：对象，或基于 props 的函数 / Semantic class / style: an object or a props-based function */
export type MasonrySemanticValue<V> = V | ((info: { props: MasonryProps<any> }) => V)

export interface MasonryProps<T = unknown> {
  items?: Array<MasonryItemInput<T>>
  /** 自定义渲染，item.children 优先 / Custom renderer; item.children wins when present */
  itemRender?: (item: MasonryItem<T> & { index: number; column: number }) => JSX.Element
  /** 列数，可传断点对象做响应式 / Column count; pass a breakpoint map for responsive columns */
  columns?: number | Partial<Record<MasonryBreakpoint, number>>
  /** 间距：固定值、断点对象，或 [水平, 垂直] / Gap: fixed value, breakpoint map, or [horizontal, vertical] */
  gutter?: MasonryGap | [MasonryGap, MasonryGap]
  /** @deprecated 旧版间距，等价于 gutter / @deprecated Legacy gap, equivalent to gutter */
  gap?: number
  /** 子项尺寸变化时是否重新排版，默认 false / Re-layout when items resize, defaults to false */
  fresh?: boolean
  /** 排版完成或列变化时回调 / Fired after layout or column changes */
  onLayoutChange?: (items: MasonryLayoutItem<T>[]) => void
  class?: string
  style?: JSX.CSSProperties
  classNames?: MasonrySemanticValue<MasonryClassNames>
  styles?: MasonrySemanticValue<MasonryStyles>
}

interface ResolvedItem<T> {
  key: MasonryKey
  item: MasonryItem<T>
  index: number
}

const BREAKPOINTS: MasonryBreakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl']
/** 与 antd 保持一致的断点（xxl 之外的 xxxl 未纳入） / Breakpoints aligned with antd (xxxl beyond xxl is not included) */
const QUERIES: Record<MasonryBreakpoint, string> = {
  xs: '(max-width: 575px)',
  sm: '(min-width: 576px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 992px)',
  xl: '(min-width: 1200px)',
  xxl: '(min-width: 1600px)',
}

/** 监听断点；SSR 下始终为空对象 / Observe breakpoints; always an empty object under SSR */
function createScreens() {
  const [screens, setScreens] = createSignal<Partial<Record<MasonryBreakpoint, boolean>>>({})

  onMount(() => {
    if (typeof window.matchMedia !== 'function') return
    const queries = BREAKPOINTS.map(bp => window.matchMedia(QUERIES[bp]))
    const update = () => {
      const next: Partial<Record<MasonryBreakpoint, boolean>> = {}
      BREAKPOINTS.forEach((bp, index) => {
        next[bp] = queries[index].matches
      })
      setScreens(next)
    }
    update()
    const offs = queries.map(query => {
      query.addEventListener('change', update)
      return () => query.removeEventListener('change', update)
    })
    onCleanup(() => offs.forEach(off => off()))
  })

  return screens
}

const pickByBreakpoint = (
  gap: MasonryGap | undefined,
  screens: Partial<Record<MasonryBreakpoint, boolean>>,
): number | undefined => {
  if (gap === undefined) return undefined
  if (typeof gap === 'number') return gap
  for (let index = BREAKPOINTS.length - 1; index >= 0; index -= 1) {
    const bp = BREAKPOINTS[index]
    if (screens[bp] && gap[bp] !== undefined) return gap[bp]
  }
  return undefined
}

const isItemDescriptor = (value: unknown): value is MasonryItem<unknown> =>
  typeof value === 'object' && value !== null && !('nodeType' in value)

/**
 * 瀑布流：JS 计算列高 + 绝对定位。
 * Waterfall layout: column heights are computed in JS and items are absolutely positioned.
 * 与 antd 一致：最短列优先、支持固定列 / 固定高度、响应式列数与间距、
 * onLayoutChange 回传列信息；旧的 `items: JSX.Element[]` 写法继续可用。
 * Matches antd: shortest-column-first, fixed column / fixed height, responsive columns
 * and gaps, plus column info reported through onLayoutChange; the legacy
 * `items: JSX.Element[]` form keeps working.
 */
export function Masonry<T = unknown>(props: MasonryProps<T>) {
  const screens = createScreens()
  const semantic = <V,>(value: MasonrySemanticValue<V> | undefined): V | undefined =>
    typeof value === 'function' ? (value as (info: { props: MasonryProps<T> }) => V)({ props }) : value
  let rootEl: HTMLDivElement | undefined
  // 顶层统一监听容器尺寸，替代组件内手写 ResizeObserver / Observe the container at the top level instead of a hand-written ResizeObserver
  const rootSize = createElementSize(() => rootEl, { dpr: false })
  const itemRefs = new Map<MasonryKey, HTMLElement>()
  const [heights, setHeights] = createSignal<Array<[MasonryKey, number]>>([])

  const resolved = createMemo<ResolvedItem<T>[]>(() =>
    (props.items ?? []).map((entry, index) => {
      if (isItemDescriptor(entry)) {
        return { key: entry.key ?? index, item: entry as MasonryItem<T>, index }
      }
      return { key: index, item: { children: entry as JSX.Element }, index }
    }),
  )

  const columnCount = createMemo(() => {
    const columns = props.columns
    if (columns === undefined) return 3
    if (typeof columns === 'number') return Math.max(1, columns)
    for (let index = BREAKPOINTS.length - 1; index >= 0; index -= 1) {
      const bp = BREAKPOINTS[index]
      if (screens()[bp] && columns[bp] !== undefined) return Math.max(1, columns[bp]!)
    }
    return Math.max(1, columns.xs ?? 1)
  })

  /** [水平, 垂直]；只传一个值时垂直沿用水平 / [horizontal, vertical]; vertical falls back to horizontal when only one value is given */
  const gutters = createMemo<[number, number]>(() => {
    const raw = props.gutter ?? props.gap ?? 0
    const pair = Array.isArray(raw) ? raw : [raw, undefined]
    const horizontal = pickByBreakpoint(pair[0], screens()) ?? 0
    const vertical = pickByBreakpoint(pair[1], screens()) ?? horizontal
    return [Math.max(0, horizontal), Math.max(0, vertical)]
  })

  const measure = () => {
    const next: Array<[MasonryKey, number]> = resolved().map(entry => {
      const element = itemRefs.get(entry.key)
      const measured = element?.getBoundingClientRect().height ?? 0
      return [entry.key, entry.item.height ?? measured]
    })
    const current = heights()
    if (
      current.length === next.length &&
      current.every((pair, index) => pair[0] === next[index][0] && pair[1] === next[index][1])
    ) {
      return
    }
    setHeights(next)
  }

  const scheduler = createFrameScheduler(measure)

  // 容器尺寸变化后重新测量 / Re-measure when the container size changes
  createEffect(() => {
    rootSize.width()
    rootSize.height()
    scheduler.schedule()
  })

  createEffect(() => {
    // items 或列数变化后重新测量 / Re-measure after items or the column count changes
    resolved()
    columnCount()
    scheduler.schedule()
  })

  const layout = createMemo(() => {
    const count = columnCount()
    const vertical = gutters()[1]
    const measured = new Map(heights())
    const columnHeights = new Array<number>(count).fill(0)
    const positions = new Map<MasonryKey, { column: number; top: number }>()
    const columns: Array<{ key: MasonryKey; column: number }> = []

    for (const entry of resolved()) {
      const height = measured.get(entry.key) ?? entry.item.height ?? 0
      const preferred = entry.item.column ?? columnHeights.indexOf(Math.min(...columnHeights))
      const column = Math.max(0, Math.min(preferred, count - 1))
      positions.set(entry.key, { column, top: columnHeights[column] })
      columns.push({ key: entry.key, column })
      columnHeights[column] += height + vertical
    }

    return {
      positions,
      columns,
      totalHeight: Math.max(0, Math.max(...columnHeights) - vertical),
    }
  })

  // 列分配变化时通知 / Notify when the column assignment changes
  let lastSignature = ''
  createEffect(() => {
    const callback = props.onLayoutChange
    if (!callback) return
    const { columns } = layout()
    const entries = resolved()
    if (columns.length !== entries.length) return
    const signature = columns.map(({ key, column }) => `${key}:${column}`).join('|')
    if (signature === lastSignature) return
    lastSignature = signature
    const byKey = new Map(entries.map(entry => [entry.key, entry.item]))
    callback(
      columns.map(({ key, column }) => ({ ...byKey.get(key)!, key, column })),
    )
  })

  // 根尺寸与图片加载都会影响高度 / Root size and asset loading both affect heights
  onMount(() => {
    measure()
    if (!rootEl) return
    const onAssetLoad = () => scheduler.schedule()
    rootEl.addEventListener('load', onAssetLoad, true)
    rootEl.addEventListener('error', onAssetLoad, true)

    onCleanup(() => {
      rootEl?.removeEventListener('load', onAssetLoad, true)
      rootEl?.removeEventListener('error', onAssetLoad, true)
      scheduler.cancel()
    })
  })

  // fresh：持续监听子项尺寸；多元素观察无法套用单元素的 createElementSize
  // fresh: keep observing item sizes; multi-element observation does not fit the single-element createElementSize
  let itemObserver: ResizeObserver | undefined
  createEffect(() => {
    if (!props.fresh || typeof ResizeObserver === 'undefined') return
    const entries = resolved()
    if (!itemObserver) itemObserver = new ResizeObserver(() => scheduler.schedule())
    itemObserver.disconnect()
    entries.forEach(entry => {
      const element = itemRefs.get(entry.key)
      if (element) itemObserver!.observe(element)
    })
  })
  onCleanup(() => itemObserver?.disconnect())

  const rootStyle = (): JSX.CSSProperties => ({
    height: `${layout().totalHeight}px`,
    '--ew-masonry-item-width': `calc((100% + ${gutters()[0]}px) / ${columnCount()})`,
    ...semantic(props.styles)?.root,
    ...props.style,
  })

  const itemStyle = (column: number, top: number): JSX.CSSProperties => ({
    'inset-inline-start': `calc(var(--ew-masonry-item-width) * ${column})`,
    width: `calc(var(--ew-masonry-item-width) - ${gutters()[0]}px)`,
    top: `${top}px`,
    ...semantic(props.styles)?.item,
  })

  const renderContent = (entry: ResolvedItem<T>, column: number) => {
    const { item, index } = entry
    if (item.children !== undefined) return item.children
    return props.itemRender?.({ ...item, index, column })
  }

  return (
    <div
      ref={element => {
        rootEl = element
      }}
      class={cn('ew-masonry', props.class, semantic(props.classNames)?.root)}
      style={rootStyle()}
    >
      <For each={resolved()}>
        {entry => {
          onCleanup(() => itemRefs.delete(entry.key))
          const position = () => layout().positions.get(entry.key)
          return (
            <div
              class={cn('ew-masonry__item', semantic(props.classNames)?.item)}
              ref={element => {
                itemRefs.set(entry.key, element)
                scheduler.schedule()
              }}
              style={itemStyle(position()?.column ?? 0, position()?.top ?? 0)}
            >
              {renderContent(entry, position()?.column ?? 0)}
            </div>
          )
        }}
      </For>
    </div>
  )
}