/** 支持的图表类型：只覆盖常用场景，不做 ECharts 全量封装 */
export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'scatter'

/** 一条数据系列：data 与 categories 按下标一一对应 */
export interface ChartSeries {
  /** 系列名，用于图例与 tooltip */
  name: string
  /** 数值数组 */
  data: number[]
  /** 覆盖主题调色板中的对应颜色 */
  color?: string
  /** 同一 stack 的系列会堆叠（line / area / bar） */
  stack?: string
}

export interface ChartProps {
  /** 图表类型，默认 line */
  type?: ChartType
  /** 类目轴数据（pie / donut 用作扇区名称） */
  categories?: string[]
  /** 数据系列 */
  series: ChartSeries[]
  /** 高度，数字按 px 处理，默认 280 */
  height?: number | string
  /** 加载中：叠加骨架与旋转指示 */
  loading?: boolean
  /** 空数据：无 series 或全部 data 为空时自动进入空态，也可强制开启 */
  empty?: boolean
  /** 逃生口：浅合并到生成的 option 上，可覆盖任意 ECharts 配置 */
  options?: Record<string, unknown>
  /** 事件绑定，键为 ECharts 事件名（click / legendselectchanged…） */
  onEvents?: Record<string, (params: unknown) => void>
  /** 容器无障碍名称 */
  ariaLabel?: string
  class?: string
}

export type { ChartTheme } from './theme'
export type { EChartsCoreOption, EChartsInstance } from './echarts'
