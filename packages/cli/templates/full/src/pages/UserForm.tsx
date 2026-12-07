import { Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { toast, type SelectOption } from 'ew-solid-ui'
import { FormPage, PageContainer } from '@/admin'
import { roleLabel, userStatusLabel } from '@/app/labels'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { createUser, fetchUser, updateUser } from '@/services/users'
import type { Role, UserStatus } from '@/services/types'

const ROLE_VALUES: Role[] = ['admin', 'operator', 'viewer']
const STATUS_VALUES: UserStatus[] = ['active', 'disabled']

/** 新建 / 编辑用户：同一个页面，路由带 id 时为编辑 */
export default function UserForm(props: { params: Record<string, string> }) {
  const navigate = useNavigate()
  const editing = () => Boolean(props.params.id)

  const detail = createQuery(
    () => (props.params.id ? `users:${props.params.id}` : ''),
    () => fetchUser(props.params.id),
    { enabled: () => editing() },
  )

  const roleOptions = (): SelectOption[] =>
    ROLE_VALUES.map(value => ({ label: roleLabel(value), value }))
  const statusOptions = (): SelectOption[] =>
    STATUS_VALUES.map(value => ({ label: userStatusLabel(value), value }))

  const submit = async (values: Record<string, unknown>) => {
    const payload = {
      name: String(values.name ?? ''),
      email: String(values.email ?? ''),
      phone: String(values.phone ?? ''),
      role: String(values.role ?? 'operator') as Role,
      status: String(values.status ?? 'active') as UserStatus,
      department: String(values.department ?? ''),
    }

    try {
      if (editing()) await updateUser(props.params.id, payload)
      else await createUser(payload)
      invalidateQueries('users')
      invalidateQueries('dashboard:stats')
      toast.success(t('common.success'))
      navigate('/users')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  return (
    <Show
      when={!editing() || detail.data()}
      fallback={
        <PageContainer title={t('users.edit')} loading>
          {null}
        </PageContainer>
      }
    >
      <FormPage
        title={editing() ? t('users.edit') : t('users.new')}
        subtitle={t('users.roleHint')}
        onBack={() => navigate('/users')}
        initialValues={{
          name: detail.data()?.name ?? '',
          email: detail.data()?.email ?? '',
          phone: detail.data()?.phone ?? '',
          role: detail.data()?.role ?? 'operator',
          status: detail.data()?.status ?? 'active',
          department: detail.data()?.department ?? '运营部',
        }}
        fields={[
          {
            name: 'name',
            label: t('users.name'),
            required: true,
            rules: [{ required: true, message: t('users.name') }],
          },
          {
            name: 'email',
            label: t('users.email'),
            control: 'email',
            required: true,
            rules: [
              { required: true, message: t('users.email') },
              { type: 'email', message: t('users.email') },
            ],
          },
          { name: 'phone', label: t('users.phone') },
          {
            name: 'role',
            label: t('common.role'),
            control: 'select',
            options: roleOptions(),
          },
          {
            name: 'status',
            label: t('common.status'),
            control: 'select',
            options: statusOptions(),
          },
          {
            name: 'department',
            label: t('users.department'),
            placeholder: t('users.department'),
          },
        ]}
        onReset={() => navigate('/users')}
        onSubmit={values => void submit(values)}
      />
    </Show>
  )
}