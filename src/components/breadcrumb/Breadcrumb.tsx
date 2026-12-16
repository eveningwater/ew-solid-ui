import { For, Show, splitProps, type JSX } from 'solid-js'
import { Link } from '../typography'
import { cn } from '../../utils/cn'
import { shouldHandleNav } from '../../utils/navigation'

export interface BreadcrumbItem {
  /** 面包屑文案，支持任意 JSX / Breadcrumb text, accepts any JSX */
  title: JSX.Element
  /** 跳转地址，传入后渲染为链接 / Target URL; when provided the item renders as a link */
  href?: string
  /** 点击回调：未传 href 时按钮仍可响应点击 / Click handler: the button still responds to clicks when href is absent */
  onClick?: (event: MouseEvent) => void
  /** 链接打开方式 / Link open target */
  target?: string
  rel?: string
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
  /** 分隔符，默认 "/" / Separator, defaults to "/" */
  separator?: JSX.Element
  /** 导航的无障碍名称，默认 Breadcrumb / Accessible name of the nav, defaults to Breadcrumb */
  ariaLabel?: string
  /**
   * 站内跳转拦截：传入后点击带 href 的项会阻止浏览器默认跳转并回调，
   * 由业务交给客户端路由；修饰键与中键仍然放行
   * In-app navigation interceptor: when provided, clicking an item with href prevents the
   * browser's default navigation and calls back so the consumer can route on the client;
   * modifier keys and middle clicks are still let through.
   */
  onNavigate?: (item: BreadcrumbItem, event: MouseEvent) => void
  class?: string
}

/**
 * 面包屑：`items` 的最后一项视为当前页（aria-current="page"）。
 * 有 href 或 onClick 的项渲染为链接 / 按钮，其余为纯文本。
 * Breadcrumb: the last entry of `items` is treated as the current page (aria-current="page").
 * Items with href or onClick render as a link / button, the rest as plain text.
 */
export function Breadcrumb(props: BreadcrumbProps) {
  const [local] = splitProps(props, ['items', 'separator', 'ariaLabel', 'onNavigate', 'class'])

  const onLinkClick = (item: BreadcrumbItem, event: MouseEvent) => {
    // 站内跳转：交给业务路由，避免整页刷新 / In-app navigation: hand it to the consumer's router instead of a full reload
    if (item.href && local.onNavigate && shouldHandleNav(event, item.target)) {
      event.preventDefault()
      local.onNavigate(item, event)
      return
    }
    item.onClick?.(event)
  }

  return (
    <nav class={cn('ew-breadcrumb', local.class)} aria-label={local.ariaLabel ?? 'Breadcrumb'}>
      <ol class="ew-breadcrumb__list">
        <For each={local.items}>
          {(item, index) => (
            <li class="ew-breadcrumb__item">
              <Show when={index() > 0}>
                <span class="ew-breadcrumb__separator" aria-hidden="true">
                  {local.separator ?? '/'}
                </span>
              </Show>
              <Show
                when={index() === local.items.length - 1}
                fallback={
                  <Show
                    when={item.href || item.onClick}
                    fallback={<span class="ew-breadcrumb__text">{item.title}</span>}
                  >
                    <Link
                      class="ew-breadcrumb__link"
                      href={item.href}
                      target={item.target}
                      rel={item.rel}
                      onClick={event => onLinkClick(item, event)}
                    >
                      {item.title}
                    </Link>
                  </Show>
                }
              >
                <span class="ew-breadcrumb__current" aria-current="page">
                  {item.title}
                </span>
              </Show>
            </li>
          )}
        </For>
      </ol>
    </nav>
  )
}
