import { createSignal } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button } from 'ew-solid-ui'
import { CrudTable } from '@/admin'
import { roleLabels, setUsers, users } from '@/store/users'

/** 列表页：查询、新建、编辑、删除全部走 CrudTable */
export default function Users() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = createSignal('')

  const filtered = () => {
    const text = keyword().trim().toLowerCase()
    if (!text) return users()
    return users().filter(
      user =>
        user.name.toLowerCase().includes(text) || user.email.toLowerCase().includes(text),
    )
  }

  return (
    <CrudTable
      title="用户管理"
      columns={[
        { key: 'name', title: '姓名', field: 'name' },
        { key: 'email', title: '邮箱', field: 'email' },
        { key: 'role', title: '角色', render: row => roleLabels[row.role] },
        { key: 'createdAt', title: '创建时间', field: 'createdAt' },
      ]}
      data={filtered()}
      rowKey={row => row.id}
      query={[{ name: 'keyword', label: '关键字', placeholder: '姓名 / 邮箱' }]}
      onSearch={values => setKeyword(values.keyword ?? '')}
      onReset={() => setKeyword('')}
      onCreate={() => navigate('/users/new')}
      onEdit={row => navigate(`/users/${row.id}/edit`)}
      onDelete={row => {
        setUsers(prev => prev.filter(user => user.id !== row.id))
      }}
      rowActions={row => (
        <Button variant="link" size="sm" onClick={() => navigate(`/users/${row.id}`)}>
          详情
        </Button>
      )}
    />
  )
}
