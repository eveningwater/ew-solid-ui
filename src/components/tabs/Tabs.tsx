import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface TabItem {
  key: string
  label: JSX.Element | string
  children?: JSX.Element
  disabled?: boolean
}

export interface TabsProps {
  items: TabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  position?: 'top' | 'bottom' | 'left' | 'right'
  type?: 'line' | 'card'
  class?: string
}

/**
 * 标签页：role=tablist / tab / tabpanel，方向键切换。
 * 标签是固定数量的 role=tab 控件，语义与 Button 变体不同，使用原生 button。
 */
export function Tabs(props: TabsProps) {
  const [local] = splitProps(props, [
    'items',
    'activeKey',
    'defaultActiveKey',
    'onChange',
    'position',
    'type',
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
    const tab = trigger.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]')[target.i]
    tab?.focus()
  }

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
            <button
              type="button"
              role="tab"
              class="ew-tabs__tab"
              classList={{ 'ew-tabs__tab--active': item.key === active() }}
              aria-selected={item.key === active()}
              aria-controls={`ew-tabs-panel-${item.key}`}
              id={`ew-tabs-tab-${item.key}`}
              tabindex={item.key === active() ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.key)}
              onKeyDown={event => onKeyDown(event, index())}
            >
              {item.label}
            </button>
          )}
        </For>
      </div>
      <Show when={current()}>
        {item => (
          <div
            class="ew-tabs__panel"
            role="tabpanel"
            id={`ew-tabs-panel-${item().key}`}
            aria-labelledby={`ew-tabs-tab-${item().key}`}
            tabindex={0}
          >
            {item().children}
          </div>
        )}
      </Show>
    </div>
  )
}
