import type { ECharts } from 'echarts/core'

export type EChartsInstance = ECharts

/** ECharts 的配置对象类型（按需注册后的核心类型） */
export type EChartsCoreOption = Record<string, unknown>

type EChartsCore = typeof import('echarts/core')

let registration: Promise<EChartsCore> | null = null

/**
 * 按需加载并注册 ECharts 模块，全局只执行一次。
 * 只在浏览器端调用；SSR 阶段由组件渲染占位符。
 */
export const loadECharts = (): Promise<EChartsCore> => {
  if (!registration) {
    registration = Promise.all([
      import('echarts/core'),
      import('echarts/charts'),
      import('echarts/components'),
      import('echarts/renderers'),
    ]).then(([core, charts, components, renderers]) => {
      core.use([
        charts.LineChart,
        charts.BarChart,
        charts.PieChart,
        charts.ScatterChart,
        components.GridComponent,
        components.TooltipComponent,
        components.LegendComponent,
        components.TitleComponent,
        components.DatasetComponent,
        components.AriaComponent,
        renderers.CanvasRenderer,
      ])
      return core
    })
  }
  return registration
}
