import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button, Icon, Skeleton, cn, useLocale } from 'ew-solid-ui'

export interface ProCardTab {
  key: string
  label: JSX.Element | string
  disabled?: boolean
}

export interface ProCardAction {
  key: string
  label?: JSX.Element | string
  icon?: JSX.Element
  disabled?: boolean
  onClick?: () => void
}

export interface ProCardProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  /** 头部右侧操作区 */
  extra?: JSX.Element
  /** 标题左侧头像 */
  avatar?: JSX.Element
  /** 顶部封面 */
  cover?: JSX.Element
  /** 头部标签页，切页不销毁内容，只切换高亮 */
  tabs?: ProCardTab[]
  activeTabKey?: string
  defaultActiveTabKey?: string
  onTabChange?: (key: string) => void
  /** 底部操作区 */
  actions?: ProCardAction[]
  /** 头部可折叠 */
  collapsible?: boolean
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
  /** 透明背景，用于嵌套卡片 */
  ghost?: boolean
  /** 是否显示边框，默认 true */
  bordered?: boolean
  loading?: boolean
  padding?: 'none' | 'sm' | 'lg'
  class?: string
  bodyClass?: string
  footer?: JSX.Element
  children?: JSX.Element
}

/** 高级卡片：封面 / 头像 / 标题 / 标签页 / 折叠 / 操作区，样式全部走 --ew-* 令牌 */
export function ProCard(props: ProCardProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'avatar',
    'cover',
    'tabs',
    'activeTabKey',
    'defaultActiveTabKey',
    'onTabChange',
    'actions',
    'collapsible',
    'collapsed',
    'onCollapse',
    'ghost',
    'bordered',
    'loading',
    'padding',
    'class',
    'bodyClass',
    'footer',
    'children',
  ])

  const [innerTab, setInnerTab] = createSignal(local.defaultActiveTabKey ?? local.tabs?.[0]?.key ?? '')
  const [innerCollapsed, setInnerCollapsed] = createSignal(local.collapsed ?? false)

  const activeTab = () => local.activeTabKey ?? innerTab()
  const collapsed = () => local.collapsed ?? innerCollapsed()

  const selectTab = (key: string) => {
    setInnerTab(key)
    local.onTabChange?.(key)
  }

  const toggleCollapse = () => {
    const next = !collapsed()
    setInnerCollapsed(next)
    local.onCollapse?.(next)
  }

  const hasHeader = () =>
    local.title !== undefined ||
    local.subtitle !== undefined ||
    local.extra !== undefined ||
    local.avatar !== undefined ||
    !!local.tabs?.length ||
    local.collapsible

  return (
    <div
      class={cn(
        'ew-pro-card',
        local.ghost && 'ew-pro-card--ghost',
        local.bordered === false && 'ew-pro-card--borderless',
        local.padding && `ew-pro-card--padding-${local.padding}`,
        collapsed() && 'ew-pro-card--collapsed',
        local.class,
      )}
    >
      <Show when={local.cover}>
        <div class="ew-pro-card__cover">{local.cover}</div>
      </Show>

      <Show when={hasHeader()}>
        <div class="ew-pro-card__header">
          <Show when={local.avatar}>
            <span class="ew-pro-card__avatar">{local.avatar}</span>
          </Show>
          <div class="ew-pro-card__heading">
            <Show when={local.title !== undefined}>
              <div class="ew-pro-card__title">{local.title}</div>
            </Show>
            <Show when={local.subtitle !== undefined}>
              <div class="ew-pro-card__subtitle">{local.subtitle}</div>
            </Show>
          </div>
          <div class="ew-pro-card__header-extra">
            {local.extra}
            <Show when={local.collapsible}>
              <Button
                variant="ghost"
                size="sm"
                aria-label={collapsed() ? t.pro.expand : t.pro.collapse}
                aria-expanded={!collapsed()}
                onClick={toggleCollapse}
              >
                <Icon name={collapsed() ? 'chevron-down' : 'chevron-up'} size="sm" />
              </Button>
            </Show>
          </div>
        </div>
      </Show>

      <Show when={local.tabs?.length}>
        <div class="ew-pro-card__tabs" role="tablist">
          <For each={local.tabs}>
            {tab => (
              <span class={cn('ew-pro-card__tab', tab.key === activeTab() && 'is-active')}>
                <Button
                  variant="ghost"
                  size="sm"
                  role="tab"
                  aria-selected={tab.key === activeTab()}
                  disabled={tab.disabled}
                  onClick={() => selectTab(tab.key)}
                >
                  {tab.label}
                </Button>
              </span>
            )}
          </For>
        </div>
      </Show>

      <Show when={!collapsed()}>
        <div class={cn('ew-pro-card__body', local.bodyClass)}>
          <Show when={!local.loading} fallback={<Skeleton rows={4} />}>{local.children}</Show>
        </div>
      </Show>

      <Show when={local.actions?.length}>
        <div class="ew-pro-card__actions" role="group">
          <For each={local.actions}>
            {action => (
              <Button
                variant="ghost"
                size="sm"
                class="ew-pro-card__action"
                disabled={action.disabled}
                onClick={() => action.onClick?.()}
              >
                <Show when={action.icon}>
                  <span class="ew-pro-card__action-icon">{action.icon}</span>
                </Show>
                {action.label}
              </Button>
            )}
          </For>
        </div>
      </Show>

      <Show when={local.footer}>
        <div class="ew-pro-card__footer">{local.footer}</div>
      </Show>
    </div>
  )
}
