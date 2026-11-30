import { For, Show, splitProps, type JSX } from 'solid-js'
import { Link } from '../typography'
import { cn } from '../../utils/cn'

export interface BreadcrumbItem {
  /** 面包屑文案，支持任意 JSX */
  title: JSX.Element
  /** 跳转地址，传入后渲染为链接 */
  href?: string
  /** 点击回调：未传 href 时按钮仍可响应点击 */
  onClick?: (event: MouseEvent) => void
  /** 链接打开方式 */
  target?: string
  rel?: string
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
  /** 分隔符，默认 "/" */
  separator?: JSX.Element
  /** 导航的无障碍名称，默认 Breadcrumb */
  ariaLabel?: string
  class?: string
}

/**
 * 面包屑：`items` 的最后一项视为当前页（aria-current="page"）。
 * 有 href 或 onClick 的项渲染为链接 / 按钮，其余为纯文本。
 */
export function Breadcrumb(props: BreadcrumbProps) {
  const [local] = splitProps(props, ['items', 'separator', 'ariaLabel', 'class'])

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
                      onClick={item.onClick}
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
