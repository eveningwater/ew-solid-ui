import { Show, splitProps, type JSX } from 'solid-js'
import { Button, Result, cn, useLocale } from 'ew-solid-ui'

export type AdminExceptionStatus = 403 | 404 | 500

export interface ExceptionPageProps {
  status?: AdminExceptionStatus
  title?: string
  subTitle?: string
  /** 完全自定义操作区，优先于 onBack / onHome 生成的按钮 */
  extra?: JSX.Element
  onBack?: () => void
  onHome?: () => void
  class?: string
}

/** 异常页：403 / 404 / 500，默认文案走 locale，操作区可自定义 */
export function ExceptionPage(props: ExceptionPageProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['status', 'title', 'subTitle', 'extra', 'onBack', 'onHome', 'class'])

  const status = () => local.status ?? 404

  const content = () => {
    switch (status()) {
      case 403:
        return { title: t.admin.forbiddenTitle, subTitle: t.admin.forbiddenDesc }
      case 500:
        return { title: t.admin.serverErrorTitle, subTitle: t.admin.serverErrorDesc }
      default:
        return { title: t.admin.notFoundTitle, subTitle: t.admin.notFoundDesc }
    }
  }

  const actions = () => (
    <div class="ew-admin-exception__actions">
      <Show when={local.onBack}>
        <Button onClick={local.onBack}>{t.admin.back}</Button>
      </Show>
      <Show when={local.onHome}>
        <Button variant="primary" onClick={local.onHome}>
          {t.admin.home}
        </Button>
      </Show>
    </div>
  )

  return (
    <Result
      status={String(status()) as '403' | '404' | '500'}
      title={local.title ?? content().title}
      subTitle={local.subTitle ?? content().subTitle}
      extra={local.extra ?? actions()}
      class={cn('ew-admin-exception', local.class)}
    />
  )
}
