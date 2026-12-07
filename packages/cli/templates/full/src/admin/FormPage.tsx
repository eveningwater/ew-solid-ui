import { splitProps, type JSX } from 'solid-js'
import { cn, useLocale } from 'ew-solid-ui'
import { ProForm, type ProFormProps } from 'ew-solid-pro'
import { PageContainer } from './PageContainer'

export interface FormPageProps extends Omit<ProFormProps, 'class'> {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  /** 传 onBack 时展示返回按钮 */
  onBack?: () => void
  backText?: string
  loading?: boolean
  class?: string
}

/** 表单页：PageContainer + ProForm，提交 / 重置按钮文案默认取后台文案 */
export function FormPage(props: FormPageProps) {
  const t = useLocale()
  const [local, rest] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'onBack',
    'backText',
    'loading',
    'class',
    'submitText',
    'resetText',
  ])

  return (
    <PageContainer
      title={local.title}
      subtitle={local.subtitle}
      extra={local.extra}
      onBack={local.onBack}
      backText={local.backText}
      loading={local.loading}
      class={cn('ew-admin-form-page', local.class)}
    >
      <ProForm
        {...rest}
        submitText={local.submitText ?? t.admin.save}
        resetText={local.resetText ?? t.admin.cancel}
        class="ew-admin-form-page__form"
      />
    </PageContainer>
  )
}
