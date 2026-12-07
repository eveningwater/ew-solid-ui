import { Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button, StatusBadge, Timeline, confirmDialog, toast } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { DetailPage, ExceptionPage } from '@/admin'
import { roleLabel, userStatusLabel, userStatusTone } from '@/app/labels'
import { Can } from '@/auth'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { deleteUser, fetchUser } from '@/services/users'
import type { User } from '@/services/types'

/** 用户详情：角色 / 状态徽章 + 权限感知的操作区 */
export default function UserDetail(props: { params: Record<string, string> }) {
  const navigate = useNavigate()

  const query = createQuery(
    () => `users:${props.params.id}`,
    () => fetchUser(props.params.id),
  )

  const user = () => query.data()

  const remove = async () => {
    const target = user()
    if (!target) return
    const ok = await confirmDialog({
      message: t('common.deleteConfirm') + `（${target.name}）`,
      danger: true,
    })
    if (!ok) return
    try {
      await deleteUser(target.id)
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
      when={!query.error()}
      fallback={<ExceptionPage status={404} onHome={() => navigate('/users')} />}
    >
      <DetailPage<User>
        title={user()?.name ?? t('users.detail')}
        subtitle={user() ? `${t('users.email')}：${user()!.email}` : undefined}
        onBack={() => navigate('/users')}
        data={user()}
        loading={query.loading() && !user()}
        items={[
          { key: 'name', label: t('users.name') },
          { key: 'email', label: t('users.email') },
          { key: 'phone', label: t('users.phone') },
          {
            label: t('common.role'),
            render: item => (
              <StatusBadge label={roleLabel(item.role)} tone="primary" />
            ),
          },
          {
            label: t('common.status'),
            render: item => (
              <StatusBadge
                label={userStatusLabel(item.status)}
                tone={userStatusTone(item.status)}
              />
            ),
          },
          { key: 'department', label: t('users.department') },
          { key: 'createdAt', label: t('users.createdAt') },
        ]}
        footer={
          <div class="ew-full-row">
            <Can permission="user:write">
              <Button variant="primary" onClick={() => navigate(`/users/${props.params.id}/edit`)}>
                {t('common.edit')}
              </Button>
            </Can>
            <Can permission="user:delete">
              <Button variant="danger" onClick={() => void remove()}>
                {t('common.delete')}
              </Button>
            </Can>
          </div>
        }
      >
        <ProCard title={t('users.basicInfo')} padding="sm">
          <Timeline
            items={[
              {
                title: t('users.createdAt'),
                content: user()?.createdAt,
                color: 'primary',
                time: user()?.createdAt,
              },
              {
                title: t('common.status'),
                content: user() ? userStatusLabel(user()!.status) : undefined,
                color: user()?.status === 'active' ? 'success' : 'default',
              },
            ]}
          />
        </ProCard>
      </DetailPage>
    </Show>
  )
}