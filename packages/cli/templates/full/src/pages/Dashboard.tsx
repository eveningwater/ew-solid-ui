import { For, Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button, Empty, Icon, StatusBadge } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { DashboardPage } from '@/admin'
import { money, orderStatusLabel, orderStatusTone, roleLabel } from '@/app/labels'
import { Can, useSession } from '@/auth'
import { createQuery } from '@/data/query'
import { t } from '@/i18n'
import { fetchDashboardStats, fetchDashboardTrend } from '@/services/dashboard'
import { fetchOrders } from '@/services/orders'

/** 工作台：指标卡 + 最近订单 + 近 7 天趋势 + 权限感知的快捷入口 */
export default function Dashboard() {
  const navigate = useNavigate()
  const session = useSession()

  const statsQuery = createQuery(() => 'dashboard:stats', fetchDashboardStats, { staleTime: 30_000 })
  const trendQuery = createQuery(() => 'dashboard:trend', fetchDashboardTrend, { staleTime: 60_000 })
  const ordersQuery = createQuery(
    () => 'orders:recent',
    () => fetchOrders({ page: 1, pageSize: 5 }),
    { staleTime: 15_000 },
  )

  const stats = () => statsQuery.data()

  return (
    <DashboardPage
      title={t('dashboard.welcome', { name: session()?.name ?? '' })}
      subtitle={t('dashboard.roleHint', {
        role: (session()?.roles ?? []).map(roleLabel).join(' / '),
      })}
      loading={statsQuery.loading() && !stats()}
      stats={[
        {
          key: 'users',
          title: t('dashboard.users'),
          value: stats()?.users ?? 0,
          icon: <Icon name="users" size="sm" />,
          footer: `+${stats()?.growth.users ?? 0}%`,
        },
        {
          key: 'orders',
          title: t('dashboard.orders'),
          value: stats()?.orders ?? 0,
          icon: <Icon name="list" size="sm" />,
          footer: `+${stats()?.growth.orders ?? 0}%`,
        },
        {
          key: 'revenue',
          title: t('dashboard.revenue'),
          value: stats()?.revenue ?? 0,
          prefix: '¥',
          icon: <Icon name="money" size="sm" />,
          footer: `+${stats()?.growth.revenue ?? 0}%`,
        },
        {
          key: 'pending',
          title: t('dashboard.pending'),
          value: stats()?.pending ?? 0,
          icon: <Icon name="clock" size="sm" />,
        },
      ]}
    >
      <div class="ew-full-stack">
        <ProCard
          title={t('dashboard.recentOrders')}
          padding="sm"
          extra={
            <Button variant="link" size="sm" onClick={() => navigate('/orders')}>
              {t('dashboard.viewAll')}
            </Button>
          }
        >
          <Show
            when={ordersQuery.data()?.list.length}
            fallback={<Empty size="sm" description={t('common.empty')} />}
          >
            <For each={ordersQuery.data()?.list ?? []}>
              {order => (
                <div class="ew-full-order">
                  <div class="ew-full-order__main">
                    <span class="ew-full-order__no">{order.no}</span>
                    <span class="ew-full-order__meta">
                      {order.customer} · {order.createdAt}
                    </span>
                  </div>
                  <div class="ew-full-order__side">
                    <StatusBadge label={orderStatusLabel(order.status)} tone={orderStatusTone(order.status)} />
                    <span class="ew-full-order__amount">{money(order.amount)}</span>
                    <Button variant="link" size="sm" onClick={() => navigate(`/orders/${order.id}`)}>
                      {t('common.detail')}
                    </Button>
                  </div>
                </div>
              )}
            </For>
          </Show>
        </ProCard>

        <ProCard title={t('dashboard.trend')} padding="sm">
          <For each={trendQuery.data()?.categories ?? []}>
            {(label, index) => (
              <div class="ew-full-order">
                <div class="ew-full-order__main">
                  <span class="ew-full-order__no">{label}</span>
                  <span class="ew-full-order__meta">
                    {trendQuery.data()?.orders[index()] ?? 0} {t('orders.items')}
                  </span>
                </div>
                <span class="ew-full-order__amount">
                  {money(trendQuery.data()?.revenue[index()] ?? 0)}
                </span>
              </div>
            )}
          </For>
        </ProCard>

        <ProCard title={t('dashboard.quickLinks')} padding="sm">
          <div class="ew-full-quick-links">
            <Button onClick={() => navigate('/orders')}>{t('dashboard.newOrder')}</Button>
            <Can permission="product:write">
              <Button onClick={() => navigate('/products/new')}>{t('dashboard.newProduct')}</Button>
            </Can>
            <Can permission="user:write">
              <Button onClick={() => navigate('/users/new')}>{t('dashboard.newUser')}</Button>
            </Can>
          </div>
        </ProCard>
      </div>
    </DashboardPage>
  )
}