import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from 'ew-solid-ui'
import { ProDescriptions, type ProDescriptionsItem } from 'ew-solid-pro'
import { PageContainer } from './PageContainer'

export interface DetailPageProps<T = Record<string, unknown>> {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  /** 传 onBack 时展示返回按钮 */
  onBack?: () => void
  backText?: string
  data?: T
  items: ProDescriptionsItem<T>[]
  column?: number
  bordered?: boolean
  loading?: boolean
  footer?: JSX.Element
  class?: string
  /** 详情下方补充内容，例如关联列表 */
  children?: JSX.Element
}

/** 详情页：PageContainer + ProDescriptions，支持自定义底部与补充内容 */
export function DetailPage<T = Record<string, unknown>>(props: DetailPageProps<T>) {
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'onBack',
    'backText',
    'data',
    'items',
    'column',
    'bordered',
    'loading',
    'footer',
    'class',
    'children',
  ])

  return (
    <PageContainer
      title={local.title}
      subtitle={local.subtitle}
      extra={local.extra}
      onBack={local.onBack}
      backText={local.backText}
      footer={local.footer}
      loading={local.loading}
      class={cn('ew-admin-detail-page', local.class)}
    >
      <ProDescriptions
        data={local.data}
        items={local.items}
        column={local.column}
        bordered={local.bordered}
        class="ew-admin-detail-page__descriptions"
      />
      <Show when={local.children}>
        <div class="ew-admin-detail-page__extra">{local.children}</div>
      </Show>
    </PageContainer>
  )
}
