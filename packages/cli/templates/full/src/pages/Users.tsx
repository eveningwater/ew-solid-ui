import { createSignal } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button, StatusBadge, confirmDialog, toast, type TableColumn } from 'ew-solid-ui'
import { CrudTable } from '@/admin'
import {
  roleLabel,
  userStatusLabel,
  userStatusTone,
} from '@/app/labels'
import { Can, useAccess } from '@/auth'
import { usePersistedState } from '@/data/persist'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { deleteUser, deleteUsers, fetchUsers } from '@/services/users'
import type { Role, User } from '@/services/types'

const PAGE_SIZE = 10
const ROLE_VALUES: Role[] = ['admin', 'operator', 'viewer']

/** 用户列表：筛选条件与页码写入 sessionStorage，keep-alive 切回来仍在 */
export default function Users() {
  const navigate = useNavigate()
  const access = useAccess()

  const [keyword, setKeyword] = usePersistedState('users:keyword', '')
  const [role, setRole] = usePersistedState('users:role', '')
  const [status, setStatus] = usePersistedState('users:status', '')
  const [page, setPage] = usePersistedState('users:page', 1)
  const [selected, setSelected] = createSignal<string[]>([])

  const query = createQuery(
    () =>
      `users?page=${page()}&keyword=${keyword()}&role=${role()}&status=${status()}`,
    () =>
      fetchUsers({
        page: page(),
        pageSize: PAGE_SIZE,
        keyword: keyword(),
        role: role(),
        status: status(),
      }),
    { staleTime: 10_000 },
  )

  const list = () => query.data()?.list ?? []
  const total = () => query.data()?.total ?? 0
  const allChecked = () =>
    list().length > 0 && list().every(user => selected().includes(user.id))
  const someChecked = () => selected().length > 0 && !allChecked()

  const resetSelection = () => setSelected([])

  const refresh = () => {
    invalidateQueries('users')
    invalidateQueries('dashboard:stats')
  }

  const handleBatchDelete = async () => {
    const ids = selected()
    if (!ids.length) return
    const ok = await confirmDialog({
      message: t('common.batchDeleteConfirm', { count: ids.length }),
      danger: true,
    })
    if (!ok) return
    try {
      await deleteUsers(ids)
      resetSelection()
      refresh()
      toast.success(t('common.success'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const columns = [
    { key: 'name', title: t('users.name'), field: 'name' },
    { key: 'email', title: t('users.email'), field: 'email' },
    { key: 'phone', title: t('users.phone'), field: 'phone' },
    {
      key: 'role',
      title: t('common.role'),
      render: (user: User) => (
        <StatusBadge label={roleLabel(user.role)} tone="primary" />
      ),
    },
    { key: 'department', title: t('users.department'), field: 'department' },
    {
      key: 'status',
      title: t('common.status'),
      render: (user: User) => (
        <StatusBadge label={userStatusLabel(user.status)} tone={userStatusTone(user.status)} />
      ),
    },
    { key: 'createdAt', title: t('users.createdAt'), field: 'createdAt' },
  ] satisfies TableColumn<User>[]

  return (
    <CrudTable<User>
      title={t('users.title')}
      columns={columns}
      data={list()}
      rowKey={user => user.id}
      loading={query.loading()}
      query={[
        {
          name: 'keyword',
          label: t('common.keyword'),
          placeholder: t('users.name') + ' / ' + t('users.email'),
        },
        {
          name: 'role',
          label: t('common.role'),
          control: 'select',
          options: ROLE_VALUES.map(value => ({ label: roleLabel(value), value })),
        },
        {
          name: 'status',
          label: t('common.status'),
          control: 'select',
          options: [
            { label: userStatusLabel('active'), value: 'active' },
            { label: userStatusLabel('disabled'), value: 'disabled' },
          ],
        },
      ]}
      defaultQueryValues={{ keyword: keyword(), role: role(), status: status() }}
      onSearch={values => {
        setKeyword(values.keyword ?? '')
        setRole(values.role ?? '')
        setStatus(values.status ?? '')
        setPage(1)
        resetSelection()
      }}
      onReset={() => {
        setKeyword('')
        setRole('')
        setStatus('')
        setPage(1)
        resetSelection()
      }}
      pagination={{ page: page(), pageSize: PAGE_SIZE, total: total(), onChange: setPage }}
      selectable
      selectedKeys={selected()}
      onSelect={(key, checked) =>
        setSelected(prev => (checked ? [...prev, key] : prev.filter(item => item !== key)))
      }
      onSelectAll={checked => setSelected(checked ? list().map(user => user.id) : [])}
      allChecked={allChecked()}
      someChecked={someChecked()}
      onCreate={access.can('user:write') ? () => navigate('/users/new') : undefined}
      onEdit={access.can('user:write') ? user => navigate(`/users/${user.id}/edit`) : undefined}
      onDelete={
        access.can('user:delete')
          ? async user => {
              await deleteUser(user.id)
              setSelected(prev => prev.filter(id => id !== user.id))
              refresh()
            }
          : undefined
      }
      deleteConfirm={user => t('common.deleteConfirm') + `（${user.name}）`}
      actionColumnWidth="200px"
      rowActions={user => (
        <Button variant="link" size="sm" onClick={() => navigate(`/users/${user.id}`)}>
          {t('common.detail')}
        </Button>
      )}
      toolbar={
        <Can permission="user:delete">
          <Button
            size="sm"
            disabled={!selected().length}
            onClick={() => void handleBatchDelete()}
          >
            {t('common.batchDelete')}
            {selected().length ? ` (${selected().length})` : ''}
          </Button>
        </Can>
      }
    />
  )
}