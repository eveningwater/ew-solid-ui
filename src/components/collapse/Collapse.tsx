import { For, Show, createSignal, createUniqueId, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'

export interface CollapseItem {
  key: string
  label: JSX.Element | string
  children?: JSX.Element
  disabled?: boolean
  /** 标题右侧附加内容 */
  extra?: JSX.Element
}

export interface CollapseProps {
  items: CollapseItem[]
  activeKeys?: string[]
  defaultActiveKeys?: string[]
  /** 手风琴模式：同时只展开一个 */
  accordion?: boolean
  onChange?: (keys: string[]) => void
  bordered?: boolean
  class?: string
}

/** 折叠面板：受控/非受控、手风琴模式，header 按钮带 aria-expanded */
export function Collapse(props: CollapseProps) {
  const [local] = splitProps(props, [
    'items',
    'activeKeys',
    'defaultActiveKeys',
    'accordion',
    'onChange',
    'bordered',
    'class',
  ])
  const id = createUniqueId()
  const [inner, setInner] = createSignal<string[]>(local.defaultActiveKeys ?? [])
  const active = () => local.activeKeys ?? inner()

  const toggle = (key: string) => {
    const current = active()
    const isOpen = current.includes(key)
    const next = local.accordion ? (isOpen ? [] : [key]) : isOpen ? current.filter(item => item !== key) : [...current, key]
    setInner(next)
    local.onChange?.(next)
  }

  return (
    <div class={cn('ew-collapse', local.bordered === false && 'ew-collapse--borderless', local.class)}>
      <For each={local.items}>
        {item => {
          const open = () => active().includes(item.key)
          return (
            <div class="ew-collapse__item" classList={{ 'ew-collapse__item--open': open() }}>
              <Button
                variant="text"
                class="ew-collapse__header"
                aria-expanded={open()}
                aria-controls={`${id}-panel-${item.key}`}
                id={`${id}-header-${item.key}`}
                disabled={item.disabled}
                onClick={() => toggle(item.key)}
              >
                <span class="ew-collapse__arrow" aria-hidden="true">
                  <Icon name="chevron-right" size="sm" />
                </span>
                <span class="ew-collapse__label">{item.label}</span>
                <Show when={item.extra}>
                  <span class="ew-collapse__extra">{item.extra}</span>
                </Show>
              </Button>
              <Show when={open()}>
                <div
                  class="ew-collapse__panel"
                  role="region"
                  id={`${id}-panel-${item.key}`}
                  aria-labelledby={`${id}-header-${item.key}`}
                >
                  {item.children}
                </div>
              </Show>
            </div>
          )
        }}
      </For>
    </div>
  )
}
