import { Show, splitProps, type JSX } from 'solid-js'
import { Button, Icon, Spin, cn, useLocale } from 'ew-solid-ui'

export interface PageContainerProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  /** 标题右侧操作区 */
  extra?: JSX.Element
  /** 传 onBack 时展示返回按钮；backText 可覆盖文案 */
  onBack?: () => void
  backText?: string
  footer?: JSX.Element
  loading?: boolean
  class?: string
  children?: JSX.Element
}

/** 页面容器：统一的标题区 / 内容区 / 页脚与加载态，所有页面级组件共用 */
export function PageContainer(props: PageContainerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'onBack',
    'backText',
    'footer',
    'loading',
    'class',
    'children',
  ])

  return (
    <div class={cn('ew-admin-page', local.class)}>
      <Show when={local.title !== undefined || local.extra || local.onBack}>
        <div class="ew-admin-page__header">
          <div class="ew-admin-page__heading">
            <Show when={local.onBack}>
              <Button variant="ghost" size="sm" class="ew-admin-page__back" onClick={local.onBack}>
                <Icon name="arrow-left" size="sm" />
                {local.backText ?? t.admin.back}
              </Button>
            </Show>
            <Show when={local.title !== undefined}>
              <h1 class="ew-admin-page__title">{local.title}</h1>
            </Show>
            <Show when={local.subtitle}>
              <p class="ew-admin-page__subtitle">{local.subtitle}</p>
            </Show>
          </div>
          <Show when={local.extra}>
            <div class="ew-admin-page__extra">{local.extra}</div>
          </Show>
        </div>
      </Show>

      <div class="ew-admin-page__body">
        <Show
          when={!local.loading}
          fallback={
            <div class="ew-admin-page__loading">
              <Spin />
            </div>
          }
        >
          {local.children}
        </Show>
      </div>

      <Show when={local.footer}>
        <div class="ew-admin-page__footer">{local.footer}</div>
      </Show>
    </div>
  )
}
