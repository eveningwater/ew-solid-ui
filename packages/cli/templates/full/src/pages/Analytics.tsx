import { AnalyticsPage, type AnalyticsChart } from '@/admin'
import { createQuery } from '@/data/query'
import { t } from '@/i18n'
import { fetchDashboardTrend } from '@/services/dashboard'
import { fetchProducts } from '@/services/products'

/** 数据分析：趋势与分类占比，图表能力来自 ew-solid-charts */
export default function Analytics() {
  const trend = createQuery(() => 'dashboard:trend', fetchDashboardTrend, { staleTime: 60_000 })
  const products = createQuery(
    () => 'analytics:products',
    () => fetchProducts({ page: 1, pageSize: 100 }),
    { staleTime: 60_000 },
  )

  const categoryShare = () => {
    const map = new Map<string, number>()
    for (const product of products.data()?.list ?? []) {
      map.set(product.category, (map.get(product.category) ?? 0) + 1)
    }
    return { categories: [...map.keys()], counts: [...map.values()] }
  }

  const charts = (): AnalyticsChart[] => [
    {
      key: 'revenue',
      title: t('analytics.revenue'),
      type: 'area',
      span: 2,
      categories: trend.data()?.categories ?? [],
      series: [{ name: t('analytics.revenue'), data: trend.data()?.revenue ?? [] }],
    },
    {
      key: 'orders',
      title: t('analytics.orders'),
      type: 'bar',
      categories: trend.data()?.categories ?? [],
      series: [{ name: t('analytics.orders'), data: trend.data()?.orders ?? [] }],
    },
    {
      key: 'category',
      title: t('analytics.category'),
      type: 'donut',
      categories: categoryShare().categories,
      series: [{ name: t('products.category'), data: categoryShare().counts }],
    },
  ]

  return (
    <AnalyticsPage
      title={t('analytics.title')}
      subtitle={t('analytics.subtitle')}
      charts={charts()}
      loading={(trend.loading() && !trend.data()) || (products.loading() && !products.data())}
    />
  )
}