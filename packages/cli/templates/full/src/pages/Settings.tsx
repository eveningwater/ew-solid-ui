import { For, Show, createEffect, createSignal } from 'solid-js'
import {
  Button,
  Segmented,
  Tabs,
  Upload,
  confirmDialog,
  toast,
  type UploadFileItem,
} from 'ew-solid-ui'
import { ProCard, ProForm } from 'ew-solid-pro'
import { PageContainer } from '@/admin'
import { useAuth, useSession } from '@/auth'
import { invalidateQueries } from '@/data/query'
import { language, setLanguage, t } from '@/i18n'
import { resetMockData } from '@/services/dashboard'
import { updateProfile } from '@/services/auth'
import { uploadFile } from '@/services/upload'
import { themeId, setTheme, themeOptions } from '@/app/theme'

/** 系统设置：主题 / 语言 / 账户资料 / 本地数据，全部持久化 */
export default function Settings() {
  const current = useAuth()
  const session = useSession()

  const [avatar, setAvatar] = createSignal(session()?.avatar ?? '')
  const [files, setFiles] = createSignal<UploadFileItem[]>([])
  const [resetting, setResetting] = createSignal(false)

  const syncAvatar = (url?: string) => {
    setAvatar(url ?? '')
    setFiles(url ? [{ uid: 'avatar', name: 'avatar', url, status: 'done', percent: 100 }] : [])
  }

  createEffect(() => syncAvatar(session()?.avatar))

  const saveProfile = async (values: Record<string, unknown>) => {
    try {
      const updated = await updateProfile({
        name: String(values.name ?? ''),
        email: String(values.email ?? ''),
        bio: String(values.bio ?? ''),
        department: String(values.department ?? ''),
        avatar: avatar(),
      })
      current.setUser(updated)
      toast.success(t('settings.profileSaved'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const resetData = async () => {
    const ok = await confirmDialog({ message: t('settings.resetConfirm'), danger: true })
    if (!ok) return
    setResetting(true)
    try {
      await resetMockData()
      invalidateQueries('')
      toast.success(t('settings.resetDone'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    } finally {
      setResetting(false)
    }
  }

  const themePanel = () => (
    <ProCard title={t('settings.theme')} subtitle={t('settings.themeHint')} padding="sm">
      <div class="ew-full-theme-grid">
        <For each={themeOptions}>
          {theme => (
            <Button
              class="ew-full-theme-card"
              variant={theme.id === themeId() ? 'primary' : 'default'}
              onClick={() => setTheme(theme.id)}
            >
              <span>{theme.label}</span>
              <span class="ew-full-theme-card__dot" />
            </Button>
          )}
        </For>
      </div>
    </ProCard>
  )

  const languagePanel = () => (
    <ProCard title={t('settings.language')} subtitle={t('settings.languageHint')} padding="sm">
      <Segmented
        value={language()}
        options={[
          { label: '简体中文', value: 'zh-CN' },
          { label: 'English', value: 'en-US' },
        ]}
        onChange={value => setLanguage(value === 'en-US' ? 'en-US' : 'zh-CN')}
      />
    </ProCard>
  )

  const accountPanel = () => (
    <ProCard padding="sm">
      <ProForm
        columns={2}
        initialValues={{
          name: session()?.name ?? '',
          email: session()?.email ?? '',
          department: session()?.department ?? '',
          bio: session()?.bio ?? '',
        }}
        fields={[
          {
            name: 'name',
            label: t('settings.name'),
            required: true,
            rules: [{ required: true, message: t('settings.name') }],
          },
          {
            name: 'email',
            label: t('settings.email'),
            control: 'email',
          },
          {
            name: 'department',
            label: t('settings.department'),
          },
          {
            name: 'bio',
            label: t('settings.bio'),
            control: 'textarea',
            span: 2,
          },
          {
            name: 'avatar',
            label: t('settings.avatar'),
            help: t('settings.avatarHint'),
            span: 2,
            render: () => (
              <Upload
                class="ew-full-upload"
                files={files()}
                maxCount={1}
                accept="image/*"
                hint={t('settings.avatarHint')}
                customRequest={file => (file.raw ? uploadFile(file.raw) : undefined)}
                onChange={list => {
                  setFiles(list)
                  setAvatar(list[0]?.url ?? '')
                }}
                onRemove={() => syncAvatar('')}
              />
            ),
          },
        ]}
        submitText={t('settings.saveProfile')}
        resetText={t('common.cancel')}
        onSubmit={values => void saveProfile(values)}
        onReset={() => syncAvatar(session()?.avatar)}
      />
    </ProCard>
  )

  const dataPanel = () => (
    <div class="ew-full-stack">
      <ProCard title={t('settings.resetDb')} subtitle={t('settings.resetHint')} padding="sm">
        <Button variant="danger" disabled={resetting()} onClick={() => void resetData()}>
          {t('settings.resetDb')}
        </Button>
      </ProCard>
      <ProCard title={t('settings.about')} padding="sm">
        <p>{t('settings.aboutContent')}</p>
        <p class="ew-admin-page__subtitle">
          ew-solid-ui · {themeOptions.length} themes
        </p>
      </ProCard>
    </div>
  )

  const items = () => [
    { key: 'appearance', label: t('settings.appearance'), children: (
      <div class="ew-full-stack">
        {themePanel()}
        {languagePanel()}
      </div>
    ) },
    { key: 'account', label: t('settings.account'), children: accountPanel() },
    { key: 'data', label: t('settings.data'), children: dataPanel() },
  ]

  return (
    <PageContainer title={t('settings.title')} subtitle={t('settings.subtitle')}>
      <Show when={items().length}>
        <Tabs items={items()} type="line" />
      </Show>
    </PageContainer>
  )
}