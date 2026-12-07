import { For } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button, Descriptions, StatusBadge } from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { PageContainer } from '@/admin'
import { roleLabel } from '@/app/labels'
import { Can, useSession } from '@/auth'
import { t } from '@/i18n'

/** 个人中心：当前账号信息与权限清单，便于演示 RBAC */
export default function Profile() {
  const navigate = useNavigate()
  const session = useSession()

  return (
    <PageContainer
      title={t('profile.title')}
      subtitle={t('profile.subtitle')}
      extra={
        <Can permission="setting:write">
          <Button size="sm" onClick={() => navigate('/settings')}>
            {t('profile.edit')}
          </Button>
        </Can>
      }
    >
      <div class="ew-full-stack">
        <ProCard padding="sm">
          <Descriptions
            column={2}
            bordered
            items={[
              { label: t('users.name'), value: session()?.name },
              { label: t('profile.username'), value: session()?.username },
              { label: t('users.email'), value: session()?.email },
              { label: t('users.department'), value: session()?.department },
              {
                label: t('profile.roles'),
                value: (session()?.roles ?? []).map(roleLabel).join(' / '),
              },
              { label: t('settings.bio'), value: session()?.bio },
            ]}
          />
        </ProCard>

        <ProCard title={t('profile.permissions')} padding="sm">
          <div class="ew-full-permissions">
            <For each={session()?.permissions ?? []}>
              {permission => <StatusBadge label={permission} tone="primary" />}
            </For>
          </div>
        </ProCard>
      </div>
    </PageContainer>
  )
}