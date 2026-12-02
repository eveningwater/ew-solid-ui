import { For, Show, createMemo, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Dropdown, type DropdownItem } from '../dropdown'
import { Empty } from '../empty'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface ConversationItem {
  key: string
  label: JSX.Element | string
  /** 分组名，groupable 时按此分组 / Group name; items are grouped by it when groupable is on */
  group?: string
  icon?: JSX.Element
  disabled?: boolean
}

export interface ConversationMenuItem {
  key: string
  label: JSX.Element | string
  danger?: boolean
  onClick?: () => void
}

export interface ConversationsProps {
  items: ConversationItem[]
  activeKey?: string
  onActiveChange?: (key: string) => void
  /** 按 item.group 分组展示 / Render items grouped by item.group */
  groupable?: boolean
  /** 每条会话的更多操作，渲染为 Dropdown 菜单 / More actions per conversation, rendered as a Dropdown menu */
  menu?: (item: ConversationItem) => ConversationMenuItem[]
  class?: string
}

/** 会话列表：单选、可分组，更多操作复用 Dropdown / Conversation list: single selection, optional grouping, more actions reuse Dropdown */
export function Conversations(props: ConversationsProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['items', 'activeKey', 'onActiveChange', 'groupable', 'menu', 'class'])

  const groups = createMemo(() => {
    if (!local.groupable) return [{ key: '', items: local.items }]
    const map = new Map<string, ConversationItem[]>()
    for (const item of local.items) {
      const key = item.group ?? ''
      const list = map.get(key)
      if (list) list.push(item)
      else map.set(key, [item])
    }
    return [...map.entries()].map(([key, items]) => ({ key, items }))
  })

  const actions = (item: ConversationItem): DropdownItem[] =>
    (local.menu?.(item) ?? []).map(action => ({
      key: action.key,
      label: action.label,
      danger: action.danger,
    }))

  const runAction = (item: ConversationItem, key: string) => {
    local.menu?.(item)?.find(action => action.key === key)?.onClick?.()
  }

  return (
    <div class={cn('ew-conversations', local.class)}>
      <Show when={local.items.length} fallback={<Empty size="sm" />}>
        <For each={groups()}>
          {group => (
            <div class="ew-conversations__group">
              <Show when={group.key}>
                <div class="ew-conversations__group-title">{group.key}</div>
              </Show>
              <ul class="ew-conversations__items">
                <For each={group.items}>
                  {item => (
                    <li
                      class={cn(
                        'ew-conversations__item',
                        item.key === local.activeKey && 'ew-conversations__item--active',
                      )}
                    >
                      <Button
                        variant="ghost"
                        block
                        disabled={item.disabled}
                        class="ew-conversations__main"
                        onClick={() => local.onActiveChange?.(item.key)}
                      >
                        <Show when={item.icon}>
                          <span class="ew-conversations__icon">{item.icon}</span>
                        </Show>
                        <span class="ew-conversations__label">{item.label}</span>
                      </Button>
                      <Show when={actions(item).length}>
                        <Dropdown items={actions(item)} onSelect={key => runAction(item, key)}>
                          <Button
                            size="sm"
                            variant="ghost"
                            class="ew-conversations__more"
                            aria-label={t.conversations.more}
                          >
                            <Icon name="more" size="sm" />
                          </Button>
                        </Dropdown>
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}
