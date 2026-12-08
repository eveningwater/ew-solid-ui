import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface TabItem {
  key: string
  label: JSX.Element | string
  children?: JSX.Element
  disabled?: boolean
  /** 单独控制该标签是否可关闭，优先于 Tabs 的 closable / Per-tab close switch that takes precedence over the Tabs closable prop */
  closable?: boolean
}

export interface TabsProps {
  items: TabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  position?: 'top' | 'bottom' | 'left' | 'right'
  type?: 'line' | 'card'
  /** 全部标签可关闭（tab 自身 closable=false 时不渲染关闭按钮） / Make every tab closable (no close button is rendered when a tab sets closable=false) */
  closable?: boolean
  onClose?: (key: string) => void
  class?: string
}

/**
 * 标签页：role=tablist / tab / tabpanel，方向键切换。
 * Tabs: role=tablist / tab / tabpanel with arrow-key navigation.
 * 标签与关闭位复用 Button，roving tabindex 交给 tabindex 属性。
 * The tab and close slot reuse Button, while the roving tabindex is handled by the tabindex attribute.
 */
export function Tabs(props: TabsProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'items',
    'activeKey',
    'defaultActiveKey',
    'onChange',
    'position',
    'type',
    'closable',
    'onClose',
    'class',
  ])
  const [inner, setInner] = createSignal(local.defaultActiveKey ?? local.items[0]?.key ?? '')

  const active = () => local.activeKey ?? inner()
  const current = createMemo(() => local.items.find(item => item.key === active()))
  const vertical = () => local.position === 'left' || local.position === 'right'

  const select = (key: string) => {
    setInner(key)
    local.onChange?.(key)
  }

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const trigger = event.currentTarget as HTMLElement
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const enabled = local.items
      .map((item, i) => ({ item, i }))
      .filter(entry => !entry.item.disabled)
    if (enabled.length === 0) return

    const position = enabled.findIndex(entry => entry.i === index)
    let next = position
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = enabled.length - 1
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (position + 1) % enabled.length
    else next = (position - 1 + enabled.length) % enabled.length

    const target = enabled[next]
    select(target.item.key)
    const tab = (trigger.closest('[role="tablist"]') as HTMLElement | null)?.querySelectorAll<
      HTMLElement
    >('[role="tab"]')[target.i]
    tab?.focus()
  }

  const canClose = (item: TabItem) => !!local.closable && item.closable !== false && !item.disabled

  return (
    <div
      class={cn(
        'ew-tabs',
        `ew-tabs--${local.position ?? 'top'}`,
        local.type === 'card' && 'ew-tabs--card',
        local.class,
      )}
    >
      <div class="ew-tabs__nav" role="tablist" aria-orientation={vertical() ? 'vertical' : 'horizontal'}>
        <For each={local.items}>
          {(item, index) => (
            <div
              class="ew-tabs__item"
              classList={{
                'ew-tabs__item--active': item.key === active(),
                'ew-tabs__item--closable': canClose(item),
              }}
            >
              <Button
                variant="text"
                role="tab"
                class={cn('ew-tabs__tab', item.key === active() && 'ew-tabs__tab--active')}
                aria-selected={item.key === active()}
                aria-controls={item.children !== undefined ? `ew-tabs-panel-${item.key}` : undefined}
                id={`ew-tabs-tab-${item.key}`}
                tabindex={item.key === active() ? 0 : -1}
                disabled={item.disabled}
                onClick={() => select(item.key)}
                onKeyDown={event => onKeyDown(event, index())}
              >
                {item.label}
              </Button>
              <Show when={canClose(item)}>
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-tabs__close"
                  aria-label={t.tabs.close}
                  onClick={event => {
                    event.stopPropagation()
                    local.onClose?.(item.key)
                  }}
                >
                  <Icon name="close" size="xs" />
                </Button>
              </Show>
            </div>
          )}
        </For>
      </div>
      <Show when={current()}>
        {item => (
          // 没有 children 时只渲染标签栏，不生成空面板 / Render the tab list only when no panel content is provided
          <Show when={item().children !== undefined}>
            <div
              class="ew-tabs__panel"
              role="tabpanel"
              id={`ew-tabs-panel-${item().key}`}
              aria-labelledby={`ew-tabs-tab-${item().key}`}
              tabindex={0}
            >
              {item().children}
            </div>
          </Show>
        )}
      </Show>
    </div>
  )
}
