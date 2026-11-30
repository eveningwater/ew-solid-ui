import type { ChartTheme } from './theme'
import type { ChartProps } from './types'

const axisTheme = (theme: ChartTheme, showSplitLine: boolean) => ({
  axisLine: { lineStyle: { color: theme.line } },
  axisTick: { show: false },
  axisLabel: { color: theme.textSoft, fontSize: 12, fontFamily: theme.fontFamily },
  splitLine: showSplitLine
    ? { show: true, lineStyle: { color: theme.line, type: 'dashed' } }
    : { show: false },
})

const tooltipTheme = (theme: ChartTheme, trigger: 'axis' | 'item') => ({
  trigger,
  backgroundColor: theme.panel,
  borderColor: theme.line,
  borderWidth: 1,
  padding: [8, 12],
  textStyle: { color: theme.text, fontSize: 12, fontFamily: theme.fontFamily },
  axisPointer: { type: 'line', lineStyle: { color: theme.line } },
})

/** 没有任何有效数据时进入空态 */
export const isSeriesEmpty = (series: ChartProps['series']): boolean =>
  !series?.length || series.every(item => !item.data?.length)

/** 根据 props 与主题生成 ECharts option */
export const buildChartOption = (
  props: Pick<ChartProps, 'type' | 'categories' | 'series'>,
  theme: ChartTheme,
  animated: boolean,
): Record<string, unknown> => {
  const type = props.type ?? 'line'
  const categories = props.categories ?? []
  const seriesList = props.series ?? []

  if (type === 'pie' || type === 'donut') {
    const first = seriesList[0]
    const data = categories.length
      ? categories.map((name, index) => ({ name, value: first?.data[index] ?? 0 }))
      : (first?.data ?? []).map((value, index) => ({ name: String(index + 1), value }))

    return {
      color: theme.palette,
      animation: animated,
      animationDuration: animated ? 420 : 0,
      textStyle: { color: theme.text, fontFamily: theme.fontFamily },
      tooltip: tooltipTheme(theme, 'item'),
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: theme.textSoft, fontFamily: theme.fontFamily },
      },
      series: [
        {
          type: 'pie',
          name: first?.name ?? '',
          radius: type === 'donut' ? ['46%', '68%'] : ['0%', '64%'],
          center: ['50%', '46%'],
          data,
          itemStyle: { borderColor: theme.panel, borderWidth: 2 },
          label: { color: theme.textSoft, fontFamily: theme.fontFamily },
          labelLine: { lineStyle: { color: theme.line } },
        },
      ],
      aria: { enabled: true, decal: { show: false } },
    }
  }

  const series = seriesList.map((item, index) => {
    const color = item.color ?? theme.palette[index % theme.palette.length]

    if (type === 'bar') {
      return {
        type: 'bar',
        name: item.name,
        data: item.data,
        stack: item.stack,
        barMaxWidth: 28,
        itemStyle: { color, borderRadius: [4, 4, 0, 0] },
      }
    }

    if (type === 'scatter') {
      return {
        type: 'scatter',
        name: item.name,
        data: item.data,
        symbolSize: 9,
        itemStyle: { color },
      }
    }

    return {
      type: 'line',
      name: item.name,
      data: item.data,
      stack: item.stack,
      smooth: true,
      showSymbol: false,
      symbolSize: 7,
      lineStyle: { width: 2, color },
      itemStyle: { color },
      areaStyle: type === 'area' ? { opacity: 0.16, color } : undefined,
    }
  })

  return {
    color: theme.palette,
    animation: animated,
    animationDuration: animated ? 420 : 0,
    textStyle: { color: theme.text, fontFamily: theme.fontFamily },
    grid: {
      left: 8,
      right: 16,
      top: seriesList.length > 1 ? 40 : 16,
      bottom: 4,
      containLabel: true,
    },
    legend:
      seriesList.length > 1
        ? {
            top: 0,
            left: 0,
            icon: 'roundRect',
            itemWidth: 10,
            itemHeight: 10,
            textStyle: { color: theme.textSoft, fontFamily: theme.fontFamily },
          }
        : undefined,
    tooltip: tooltipTheme(theme, categories.length ? 'axis' : 'item'),
    xAxis: {
      type: 'category',
      boundaryGap: type === 'bar',
      data: categories,
      ...axisTheme(theme, false),
    },
    yAxis: { type: 'value', ...axisTheme(theme, true) },
    series,
    aria: { enabled: true, decal: { show: false } },
  }
}
