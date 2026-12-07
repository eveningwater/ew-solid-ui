import { For, Show, splitProps, type JSX } from 'solid-js'
import { cn } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { Chart, type ChartSeries, type ChartType } from 'ew-solid-charts'
import { PageContainer } from './PageContainer'

export interface AnalyticsChart {
  key: string
  title: JSX.Element | string
  subtitle?: JSX.Element | string
  /** 头部右侧操作区 */
  extra?: JSX.Element
  /** 图表类型，默认 line */
  type?: ChartType
  categories?: string[]
  series: ChartSeries[]
  height?: number | string
  /** 栅格占列数，默认 1 */
  span?: number
}

export interface AnalyticsPageProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  charts: AnalyticsChart[]
  /** 栅格列数，默认 2 */
  columns?: number
  loading?: boolean
  class?: string
  children?: JSX.Element
}

/** 数据分析页：图表卡片栅格，图表能力复用 ew-solid-charts */
export function AnalyticsPage(props: AnalyticsPageProps) {
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'charts',
    'columns',
    'loading',
    'class',
    'children',
  ])

  return (
    <PageContainer
      title={local.title}
      subtitle={local.subtitle}
      extra={local.extra}
      loading={local.loading}
      class={cn('ew-admin-analytics', local.class)}
    >
      <Show when={local.charts.length}>
        <div
          class="ew-admin-analytics__grid"
          style={{ '--ew-admin-analytics-columns': String(local.columns ?? 2) }}
        >
          <For each={local.charts}>
            {chart => (
              <div
                class="ew-admin-analytics__cell"
                style={{ 'grid-column': `span ${chart.span ?? 1}` }}
              >
                <ProCard
                  title={chart.title}
                  subtitle={chart.subtitle}
                  extra={chart.extra}
                  padding="sm"
                  class="ew-admin-analytics__card"
                >
                  <Chart
                    type={chart.type}
                    categories={chart.categories}
                    series={chart.series}
                    height={chart.height ?? 260}
                    ariaLabel={typeof chart.title === 'string' ? chart.title : undefined}
                  />
                </ProCard>
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={local.children}>
        <div class="ew-admin-analytics__content">{local.children}</div>
      </Show>
    </PageContainer>
  )
}
