import { For, Show, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { cn } from '../../utils/cn'

export interface PromptItem {
  key: string
  label: JSX.Element | string
  description?: JSX.Element | string
  icon?: JSX.Element
  disabled?: boolean
}

export interface PromptsProps {
  items: PromptItem[]
  title?: JSX.Element | string
  /** 允许换行，默认单行横向滚动 / Allow wrapping; defaults to a single horizontally scrolling row */
  wrap?: boolean
  /** 纵向排列，适合侧栏 / Vertical stacking, suited to sidebars */
  vertical?: boolean
  onItemClick?: (item: PromptItem) => void
  class?: string
}

/** 提示词卡片组：复用 Button 保证键盘可达 / Prompt card group: reuses Button for keyboard accessibility */
export function Prompts(props: PromptsProps) {
  const [local] = splitProps(props, ['items', 'title', 'wrap', 'vertical', 'onItemClick', 'class'])

  return (
    <div
      class={cn(
        'ew-prompts',
        local.vertical ? 'ew-prompts--vertical' : local.wrap && 'ew-prompts--wrap',
        local.class,
      )}
    >
      <Show when={local.title}>
        <div class="ew-prompts__title">{local.title}</div>
      </Show>
      <div class="ew-prompts__list">
        <For each={local.items}>
          {item => (
            <Button
              variant="ghost"
              class="ew-prompts__item"
              disabled={item.disabled}
              onClick={() => local.onItemClick?.(item)}
            >
              <Show when={item.icon}>
                <span class="ew-prompts__icon">{item.icon}</span>
              </Show>
              <span class="ew-prompts__body">
                <span class="ew-prompts__label">{item.label}</span>
                <Show when={item.description}>
                  <span class="ew-prompts__description">{item.description}</span>
                </Show>
              </span>
            </Button>
          )}
        </For>
      </div>
    </div>
  )
}
