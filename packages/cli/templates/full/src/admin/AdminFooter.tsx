import { For, splitProps, type JSX } from 'solid-js'
import { cn, useLocale } from 'ew-solid-ui'

export interface AdminFooterLink {
  label: string
  href: string
}

export interface AdminFooterProps {
  /** 友情链接；不传时使用内置的一组（官网、GitHub、npm、在线代码编辑器） */
  links?: AdminFooterLink[]
  /** 链接区标题，默认「友情链接」 */
  title?: string
  /** 版权说明，默认 MIT License · ew-solid-ui */
  copyright?: JSX.Element | string
  /** 右侧追加内容，例如构建时间、版本号 */
  extra?: JSX.Element
  class?: string
}

/** 后台页脚：左侧友情链接、右侧版权信息，可直接传给 AdminLayout 的 footer */
export function AdminFooter(props: AdminFooterProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['links', 'title', 'copyright', 'extra', 'class'])

  const links = (): AdminFooterLink[] =>
    local.links ?? [
      { label: 'eveningwater.com', href: 'https://www.eveningwater.com' },
      { label: 'GitHub', href: 'https://github.com/eveningwater/ew-solid-ui' },
      { label: 'npm', href: 'https://www.npmjs.com/package/ew-solid-ui' },
      { label: t.admin.codeEditor, href: 'https://ew-code-editor.eveningwater.com' },
    ]

  return (
    <div class={cn('ew-admin-footer', local.class)}>
      <div class="ew-admin-footer__links">
        <span class="ew-admin-footer__title">{local.title ?? t.admin.links}</span>
        <For each={links()}>
          {link => (
            <a href={link.href} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          )}
        </For>
      </div>
      <div class="ew-admin-footer__meta">
        <span>{local.copyright ?? 'MIT License · ew-solid-ui'}</span>
        {local.extra}
      </div>
    </div>
  )
}
