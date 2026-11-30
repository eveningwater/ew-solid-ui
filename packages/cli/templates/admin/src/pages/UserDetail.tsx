import { useNavigate, useParams } from '@solidjs/router'
import { Button } from 'ew-solid-ui'
import { DetailPage } from '@/admin'
import { roleLabels, users } from '@/store/users'

/** 详情页：items 决定展示字段，footer 放业务操作 */
export default function UserDetail() {
  const params = useParams()
  const navigate = useNavigate()
  const user = () => users().find(item => item.id === params.id)

  return (
    <DetailPage
      title={user()?.name ?? '用户详情'}
      subtitle={`用户 ID：${params.id}`}
      onBack={() => navigate('/users')}
      data={user()}
      items={[
        { key: 'name', label: '姓名' },
        { key: 'email', label: '邮箱' },
        { key: 'role', label: '角色', render: value => roleLabels[String(value) as keyof typeof roleLabels] },
        { key: 'createdAt', label: '创建时间' },
      ]}
      footer={
        <Button variant="primary" onClick={() => navigate(`/users/${params.id}/edit`)}>
          编辑用户
        </Button>
      }
    />
  )
}
