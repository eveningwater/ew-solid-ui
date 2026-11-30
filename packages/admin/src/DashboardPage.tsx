import { For, Show, splitProps, type JSX } from 'solid-js'
import { Statistic, cn } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { PageContainer } from './PageContainer'

export interface AdminStat {
  key: string
  title: JSX.Element | string
  value: number | string
  precision?: number
  prefix?: JSX.Element | string
  suffix?: JSX.Element | string
  /** 左上角图标 */
  icon?: JSX.Element
  /** 底部补充说明 */
  footer?: JSX.Element
}

export interface DashboardPageProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  stats?: AdminStat[]
  /** 指标卡列数，默认 4；窄屏自动降为 1 列 */
  columns?: number
  loading?: boolean
  class?: string
  children?: JSX.Element
}

/** 仪表盘：指标卡栅格 + 自定义图表/列表内容 */
export function DashboardPage(props: DashboardPageProps) {
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'stats',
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
      class={cn('ew-admin-dashboard', local.class)}
    >
      <Show when={local.stats?.length}>
        <div
          class="ew-admin-dashboard__stats"
          style={{ '--ew-admin-dashboard-columns': String(local.columns ?? 4) }}
        >
          <For each={local.stats}>
            {stat => (
              <ProCard padding="sm" class="ew-admin-dashboard__stat">
                <div class="ew-admin-dashboard__stat-head">
                  <span class="ew-admin-dashboard__stat-title">{stat.title}</span>
                  <Show when={stat.icon}>
                    <span class="ew-admin-dashboard__stat-icon">{stat.icon}</span>
                  </Show>
                </div>
                <Statistic
                  value={stat.value}
                  precision={stat.precision}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                />
                <Show when={stat.footer}>
                  <div class="ew-admin-dashboard__stat-footer">{stat.footer}</div>
                </Show>
              </ProCard>
            )}
          </For>
        </div>
      </Show>

      <Show when={local.children}>
        <div class="ew-admin-dashboard__content">{local.children}</div>
      </Show>
    </PageContainer>
  )
}
