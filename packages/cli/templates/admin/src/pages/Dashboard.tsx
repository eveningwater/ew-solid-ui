import { useNavigate } from '@solidjs/router'
import { Button, Icon } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { DashboardPage } from '@/admin'
import { users } from '@/store/users'

/** 仪表盘：指标卡与快捷入口，换成自己的统计数据即可 */
export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <DashboardPage
      title="仪表盘"
      subtitle="登录后默认进入的首页，指标卡与快捷入口都在 src/pages/Dashboard.tsx"
      extra={
        <Button variant="primary" onClick={() => navigate('/users/new')}>
          <Icon name="plus" size="xs" />
          新建用户
        </Button>
      }
      stats={[
        {
          key: 'users',
          title: '用户总数',
          value: users().length,
          icon: <Icon name="user" size="sm" />,
        },
        {
          key: 'visits',
          title: '今日访问',
          value: 1280,
          icon: <Icon name="chart" size="sm" />,
        },
        {
          key: 'orders',
          title: '待处理订单',
          value: 36,
          icon: <Icon name="list" size="sm" />,
        },
        {
          key: 'alerts',
          title: '系统告警',
          value: 2,
          icon: <Icon name="bell" size="sm" />,
        },
      ]}
    >
      <ProCard title="常用入口" padding="sm">
        <div class="quick-links">
          <Button onClick={() => navigate('/users')}>用户列表</Button>
          <Button onClick={() => navigate('/settings')}>系统设置</Button>
        </div>
      </ProCard>
    </DashboardPage>
  )
}
