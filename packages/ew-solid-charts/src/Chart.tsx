import { Show, createEffect, createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { loadECharts, type EChartsCoreOption, type EChartsInstance } from './echarts'
import { buildChartOption, isSeriesEmpty } from './option'
import { readChartTheme, type ChartTheme } from './theme'
import type { ChartProps } from './types'

const toCssSize = (value: number | string | undefined): string =>
  typeof value === 'number' ? `${value}px` : (value ?? '280px')

const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 主题化图表：基于 ECharts 的薄封装。
 * - 只覆盖 line / area / bar / pie / donut / scatter 六种常用图
 * - 颜色、文字、分割线全部取自 --ew-* 令牌，主题切换自动重绘
 * - echarts 按需动态加载，SSR 阶段渲染等高占位
 */
export function Chart(props: ChartProps) {
  const [local] = splitProps(props, [
    'type',
    'categories',
    'series',
    'height',
    'loading',
    'empty',
    'options',
    'onEvents',
    'ariaLabel',
    'class',
  ])

  const [host, setHost] = createSignal<HTMLDivElement>()
  const [canvas, setCanvas] = createSignal<HTMLDivElement>()
  const [theme, setTheme] = createSignal<ChartTheme>(readChartTheme(null))
  const [ready, setReady] = createSignal(false)
  const [failed, setFailed] = createSignal(false)

  let instance: EChartsInstance | undefined
  let disposed = false

  const isEmpty = () => local.empty ?? isSeriesEmpty(local.series)

  onMount(() => {
    const element = canvas()
    if (!element) return

    setTheme(readChartTheme(host() ?? element))

    let resizeObserver: ResizeObserver | undefined
    let themeObserver: MutationObserver | undefined

    const refreshTheme = () => setTheme(readChartTheme(host() ?? element))

    loadECharts()
      .then(core => {
        if (disposed) return
        instance = core.init(element, undefined, { renderer: 'canvas' })
        setReady(true)

        if (typeof ResizeObserver === 'function' && host()) {
          resizeObserver = new ResizeObserver(() => instance?.resize())
          resizeObserver.observe(host()!)
        }

        if (typeof MutationObserver === 'function') {
          themeObserver = new MutationObserver(refreshTheme)
          const options = {
            attributes: true,
            attributeFilter: ['data-theme', 'data-ew-dark', 'style', 'class'],
          }
          themeObserver.observe(document.documentElement, options)
          if (document.body) themeObserver.observe(document.body, options)
        }
      })
      .catch(() => {
        if (!disposed) setFailed(true)
      })

    onCleanup(() => {
      disposed = true
      resizeObserver?.disconnect()
      themeObserver?.disconnect()
      instance?.dispose()
      instance = undefined
    })
  })

  /* 数据 / 类型 / 主题变化时整体重绘，避免残留上一次的系列 */
  createEffect(() => {
    if (!ready() || !instance) return

    const empty = isEmpty()
    const base = buildChartOption(
      {
        type: local.type,
        categories: local.categories,
        series: local.series,
      },
      theme(),
      !prefersReducedMotion(),
    )
    const option = {
      ...base,
      ...(empty ? { series: [] } : null),
      ...(local.options ?? null),
    }
    instance.setOption(option as EChartsCoreOption, { notMerge: true })
  })

  /* 事件绑定：onEvents 变化时先解绑再绑定 */
  createEffect(() => {
    const events = local.onEvents
    if (!ready() || !instance || !events) return

    const offs = Object.entries(events).map(([name, handler]) => {
      instance!.on(name, handler as (params: unknown) => void)
      return () => instance?.off(name)
    })
    onCleanup(() => offs.forEach(off => off()))
  })

  return (
    <div
      ref={setHost}
      class={`ew-chart${local.class ? ` ${local.class}` : ''}`}
      style={{ height: toCssSize(local.height) }}
      role="img"
      aria-label={local.ariaLabel}
      aria-busy={local.loading ? 'true' : undefined}
    >
      <div ref={setCanvas} class="ew-chart__canvas" />
      <Show when={local.loading}>
        <div class="ew-chart__overlay" role="status" aria-label="Loading">
          <span class="ew-chart__spinner" />
        </div>
      </Show>
      <Show when={!local.loading && isEmpty() && !failed()}>
        <div class="ew-chart__overlay ew-chart__overlay--empty" role="status" aria-label="No data">
          <span class="ew-chart__dash" />
        </div>
      </Show>
      <Show when={failed()}>
        <div class="ew-chart__overlay ew-chart__overlay--error" role="alert">
          <span class="ew-chart__dash" />
        </div>
      </Show>
    </div>
  )
}
