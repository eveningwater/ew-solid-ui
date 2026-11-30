import { useNavigate, useParams } from '@solidjs/router'
import { FormPage } from '@/admin'
import { roleLabels, setUsers, users, type User } from '@/store/users'

/** 新建 / 编辑共用一个页面：路由带 id 时为编辑 */
export default function UserForm() {
  const params = useParams()
  const navigate = useNavigate()
  const editing = () => users().find(user => user.id === params.id)

  return (
    <FormPage
      title={editing() ? '编辑用户' : '新建用户'}
      subtitle={editing() ? `用户 ID：${params.id}` : '填写后保存到本地演示数据'}
      onBack={() => navigate('/users')}
      initialValues={{
        name: editing()?.name ?? '',
        email: editing()?.email ?? '',
        role: editing()?.role ?? 'operator',
      }}
      fields={[
        {
          name: 'name',
          label: '姓名',
          required: true,
          rules: [{ required: true, message: '请输入姓名' }],
        },
        {
          name: 'email',
          label: '邮箱',
          control: 'email',
          required: true,
          rules: [{ required: true, message: '请输入邮箱' }],
        },
        {
          name: 'role',
          label: '角色',
          control: 'select',
          options: Object.entries(roleLabels).map(([value, label]) => ({ label, value })),
        },
      ]}
      onReset={() => navigate('/users')}
      onSubmit={values => {
        const name = String(values.name ?? '')
        const email = String(values.email ?? '')
        const role = String(values.role ?? 'operator') as User['role']

        if (editing()) {
          setUsers(prev =>
            prev.map(user => (user.id === params.id ? { ...user, name, email, role } : user)),
          )
        } else {
          setUsers(prev => [
            ...prev,
            {
              id: String(Date.now()),
              name,
              email,
              role,
              createdAt: new Date().toISOString().slice(0, 10),
            },
          ])
        }
        navigate('/users')
      }}
    />
  )
}
