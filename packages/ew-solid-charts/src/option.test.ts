import { buildChartOption, isSeriesEmpty } from './option'
import type { ChartTheme } from './theme'

const theme: ChartTheme = {
  palette: ['#111111', '#222222', '#333333'],
  text: '#26221e',
  textSoft: '#837a70',
  line: '#e7e1d6',
  panel: '#fffdf8',
  fontFamily: 'system-ui',
  dark: false,
}

const option = (props: Parameters<typeof buildChartOption>[0], animated = true) =>
  buildChartOption(props, theme, animated) as Record<string, any>

describe('isSeriesEmpty', () => {
  it('没有系列或系列为空数组时判为空', () => {
    expect(isSeriesEmpty(undefined as unknown as never)).toBe(true)
    expect(isSeriesEmpty([])).toBe(true)
  })

  it('所有系列 data 为空时判为空', () => {
    expect(isSeriesEmpty([{ name: 'a', data: [] }, { name: 'b', data: [] }])).toBe(true)
  })

  it('任意系列有数据时判为非空', () => {
    expect(isSeriesEmpty([{ name: 'a', data: [] }, { name: 'b', data: [0] }])).toBe(false)
  })
})

describe('buildChartOption', () => {
  it('line 类型生成平滑无符号折线系列', () => {
    const result = option({
      type: 'line',
      categories: ['一月', '二月'],
      series: [{ name: 'sales', data: [1, 2] }],
    })

    const series = result.series[0]
    expect(series.type).toBe('line')
    expect(series.name).toBe('sales')
    expect(series.data).toEqual([1, 2])
    expect(series.smooth).toBe(true)
    expect(series.showSymbol).toBe(false)
    expect(series.lineStyle.width).toBe(2)
    expect(series.lineStyle.color).toBe('#111111')
    expect(series.areaStyle).toBeUndefined()
  })

  it('area 类型额外带 areaStyle', () => {
    const result = option({ type: 'area', series: [{ name: 'uv', data: [1] }] })
    expect(result.series[0].type).toBe('line')
    expect(result.series[0].areaStyle.opacity).toBe(0.16)
    expect(result.series[0].areaStyle.color).toBe('#111111')
  })

  it('bar 类型生成柱状系列并开启 boundaryGap', () => {
    const result = option({
      type: 'bar',
      categories: ['一月'],
      series: [{ name: 'bar', data: [3], stack: 'total' }],
    })
    expect(result.series[0].type).toBe('bar')
    expect(result.series[0].stack).toBe('total')
    expect(result.series[0].barMaxWidth).toBe(28)
    expect(result.series[0].itemStyle.borderRadius).toEqual([4, 4, 0, 0])
    expect(result.xAxis.boundaryGap).toBe(true)
    expect(result.xAxis.data).toEqual(['一月'])
  })

  it('scatter 类型生成散点系列', () => {
    const result = option({ type: 'scatter', series: [{ name: 'dot', data: [4, 5] }] })
    expect(result.series[0].type).toBe('scatter')
    expect(result.series[0].symbolSize).toBe(9)
    expect(result.series[0].itemStyle.color).toBe('#111111')
  })

  it('系列颜色按调色板下标取模，显式 color 优先', () => {
    const result = option({
      series: [
        { name: 'a', data: [1] },
        { name: 'b', data: [1] },
        { name: 'c', data: [1] },
        { name: 'd', data: [1], color: '#abcdef' },
      ],
    })
    expect(result.series[0].itemStyle.color).toBe('#111111')
    expect(result.series[1].itemStyle.color).toBe('#222222')
    expect(result.series[2].itemStyle.color).toBe('#333333')
    expect(result.series[3].itemStyle.color).toBe('#abcdef')
  })

  it('多系列时显示图例，单系列时不生成图例', () => {
    const multi = option({ series: [{ name: 'a', data: [1] }, { name: 'b', data: [2] }] })
    expect(multi.legend).toBeTruthy()
    expect(multi.legend.top).toBe(0)
    expect(multi.legend.textStyle.color).toBe(theme.textSoft)
    expect(multi.grid.top).toBe(40)

    const single = option({ series: [{ name: 'a', data: [1] }] })
    expect(single.legend).toBeUndefined()
    expect(single.grid.top).toBe(16)
  })

  it('tooltip 触发器按是否有类目轴切换 axis / item', () => {
    const withCategories = option({
      categories: ['一月'],
      series: [{ name: 'a', data: [1] }],
    })
    expect(withCategories.tooltip.trigger).toBe('axis')
    expect(withCategories.tooltip.backgroundColor).toBe(theme.panel)
    expect(withCategories.tooltip.borderColor).toBe(theme.line)

    const withoutCategories = option({ series: [{ name: 'a', data: [1] }] })
    expect(withoutCategories.tooltip.trigger).toBe('item')
  })

  it('animated 为 false 时关闭动画', () => {
    const off = option({ series: [{ name: 'a', data: [1] }] }, false)
    expect(off.animation).toBe(false)
    expect(off.animationDuration).toBe(0)

    const on = option({ series: [{ name: 'a', data: [1] }] }, true)
    expect(on.animation).toBe(true)
    expect(on.animationDuration).toBe(420)
  })

  it('轴样式取自主题令牌，y 轴开启虚线分割线', () => {
    const result = option({ series: [{ name: 'a', data: [1] }] })
    expect(result.xAxis.axisLabel.color).toBe(theme.textSoft)
    expect(result.xAxis.splitLine.show).toBe(false)
    expect(result.yAxis.splitLine.show).toBe(true)
    expect(result.yAxis.splitLine.lineStyle.type).toBe('dashed')
    expect(result.textStyle.fontFamily).toBe(theme.fontFamily)
  })

  it('pie 按 categories 生成扇区数据', () => {
    const result = option({
      type: 'pie',
      categories: ['苹果', '香蕉'],
      series: [{ name: 'fruit', data: [3, 7] }],
    })
    const pie = result.series[0]
    expect(pie.type).toBe('pie')
    expect(pie.name).toBe('fruit')
    expect(pie.radius).toEqual(['0%', '64%'])
    expect(pie.data).toEqual([
      { name: '苹果', value: 3 },
      { name: '香蕉', value: 7 },
    ])
    expect(result.tooltip.trigger).toBe('item')
    expect(result.legend.bottom).toBe(0)
  })

  it('donut 使用内外半径，并在无 categories 时用下标命名', () => {
    const result = option({ type: 'donut', series: [{ name: 'share', data: [5, 6] }] })
    const donut = result.series[0]
    expect(donut.radius).toEqual(['46%', '68%'])
    expect(donut.data).toEqual([
      { name: '1', value: 5 },
      { name: '2', value: 6 },
    ])
  })

  it('pie 缺少对应系列数据时用 0 兜底', () => {
    const result = option({ type: 'pie', categories: ['苹果', '香蕉'], series: [] })
    expect(result.series[0].data).toEqual([
      { name: '苹果', value: 0 },
      { name: '香蕉', value: 0 },
    ])
  })

  it('类型缺省时按 line 处理，且始终开启 aria', () => {
    const result = option({ series: [{ name: 'a', data: [1] }] })
    expect(result.series[0].type).toBe('line')
    expect(result.aria.enabled).toBe(true)
    expect(result.aria.decal.show).toBe(false)
    expect(result.color).toBe(theme.palette)
  })
})
