import { For, Show } from 'solid-js'
import {
  Button,
  Empty,
  Segmented,
  StatusBadge,
  cn,
  notification,
  toast,
} from 'ew-solid-ui'
import { ProCard } from 'ew-solid-pro'
import { PageContainer } from '@/admin'
import { notificationLabel, notificationTone } from '@/app/labels'
import { usePersistedState } from '@/data/persist'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notifications'

/** 消息中心：单条/全部已读，顶栏未读数通过缓存失效联动 */
export default function Notifications() {
  const [filter, setFilter] = usePersistedState<'all' | 'unread'>('notifications:filter', 'all')

  const query = createQuery(() => 'notifications:list', fetchNotifications, { staleTime: 10_000 })

  const list = () =>
    (query.data()?.list ?? []).filter(item => (filter() === 'unread' ? !item.read : true))
  const unread = () => query.data()?.unread ?? 0

  const read = async (id: string) => {
    try {
      await markNotificationRead(id)
      invalidateQueries('notifications')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const readAll = async () => {
    try {
      await markAllNotificationsRead()
      invalidateQueries('notifications')
      toast.success(t('common.success'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const sendTest = () => {
    notification.open({
      title: t('notifications.testTitle'),
      description: t('notifications.testContent'),
      type: 'info',
    })
  }

  return (
    <PageContainer
      title={t('notifications.title')}
      subtitle={t('notifications.subtitle')}
      extra={
        <div class="ew-full-row">
          <Button size="sm" onClick={sendTest}>
            {t('notifications.sendTest')}
          </Button>
          <Button size="sm" disabled={!unread()} onClick={() => void readAll()}>
            {t('notifications.markAll')}
          </Button>
        </div>
      }
    >
      <div class="ew-full-stack">
        <Segmented
          size="sm"
          value={filter()}
          options={[
            { label: `${t('common.all')} (${query.data()?.list.length ?? 0})`, value: 'all' },
            { label: `${t('notifications.unreadOnly')} (${unread()})`, value: 'unread' },
          ]}
          onChange={value => setFilter(value as 'all' | 'unread')}
        />

        <ProCard padding="none">
          <Show
            when={list().length}
            fallback={
              <Empty
                size="sm"
                description={filter() === 'unread' ? t('notifications.emptyUnread') : t('common.empty')}
              />
            }
          >
            <For each={list()}>
              {item => (
                <div class={cn('ew-full-notice', !item.read && 'ew-full-notice--unread')}>
                  <StatusBadge label={notificationLabel(item.level)} tone={notificationTone(item.level)} />
                  <div class="ew-full-notice__body">
                    <div class="ew-full-notice__title">{item.title}</div>
                    <div class="ew-full-notice__content">{item.content}</div>
                    <span class="ew-full-notice__time">{item.createdAt}</span>
                  </div>
                  <Show when={!item.read}>
                    <Button variant="link" size="sm" onClick={() => void read(item.id)}>
                      {t('notifications.markRead')}
                    </Button>
                  </Show>
                </div>
              )}
            </For>
          </Show>
        </ProCard>
      </div>
    </PageContainer>
  )
}