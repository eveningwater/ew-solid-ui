import { AnalyticsPage } from '@/admin'

/** 数据分析：图表来自 ew-solid-charts，换成自己的接口数据即可 */
export default function Analytics() {
  return (
    <AnalyticsPage
      title="数据分析"
      subtitle="图表数据在 src/pages/Analytics.tsx，卡片与栅格复用 ew-solid-pro"
      charts={[
        {
          key: 'visits',
          title: '访问趋势',
          subtitle: '最近 7 天',
          type: 'area',
          span: 2,
          categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          series: [
            { name: '访问量', data: [820, 932, 901, 1290, 1330, 1120, 980] },
            { name: '注册量', data: [120, 180, 150, 260, 310, 240, 210] },
          ],
        },
        {
          key: 'orders',
          title: '订单来源',
          type: 'donut',
          categories: ['直营', '分销', '活动'],
          series: [{ name: '订单', data: [58, 27, 15] }],
        },
        {
          key: 'funnel',
          title: '转化对比',
          type: 'bar',
          categories: ['访问', '注册', '试用', '付费'],
          series: [{ name: '人数', data: [4200, 1320, 620, 180] }],
        },
      ]}
    />
  )
}
