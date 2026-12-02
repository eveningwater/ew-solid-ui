import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Popover } from '../popover'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface SuggestionItem {
  key: string
  label: JSX.Element | string
  /** 选中后填入输入框的值，不传时使用 label / Value written into the input on select; falls back to label */
  value?: string
  disabled?: boolean
}

export interface SuggestionProps {
  items: SuggestionItem[]
  /** 平铺展示的最大条数，超出部分收进「更多」浮层 / Maximum inline items; the rest move into the "more" popover */
  maxVisible?: number
  /** 允许换行，默认单行横向滚动 / Allow wrapping; defaults to a single scrolling row */
  wrap?: boolean
  onSelect?: (item: SuggestionItem) => void
  class?: string
}

/** 快捷回复建议：平铺 Chip，超出部分复用 Popover 收纳 / Quick-reply suggestions: inline chips with the overflow collected in a Popover */
export function Suggestion(props: SuggestionProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['items', 'maxVisible', 'wrap', 'onSelect', 'class'])
  const [open, setOpen] = createSignal(false)

  const visible = createMemo(() =>
    local.maxVisible ? local.items.slice(0, local.maxVisible) : local.items,
  )
  const overflow = createMemo(() => (local.maxVisible ? local.items.slice(local.maxVisible) : []))

  const select = (item: SuggestionItem) => {
    setOpen(false)
    local.onSelect?.(item)
  }

  return (
    <div class={cn('ew-suggestion', local.wrap && 'ew-suggestion--wrap', local.class)}>
      <For each={visible()}>
        {item => (
          <Button
            size="sm"
            variant="ghost"
            class="ew-suggestion__item"
            disabled={item.disabled}
            onClick={() => select(item)}
          >
            {item.label}
          </Button>
        )}
      </For>
      <Show when={overflow().length}>
        <Popover
          trigger="click"
          placement="bottom"
          showArrow={false}
          open={open()}
          onOpenChange={setOpen}
          popperClass="ew-suggestion__popper"
          content={
            <div class="ew-suggestion__overflow">
              <For each={overflow()}>
                {item => (
                  <Button
                    size="sm"
                    variant="ghost"
                    class="ew-suggestion__item"
                    disabled={item.disabled}
                    onClick={() => select(item)}
                  >
                    {item.label}
                  </Button>
                )}
              </For>
            </div>
          }
        >
          <Button size="sm" variant="ghost" class="ew-suggestion__item ew-suggestion__more">
            {t.suggestion.more}
          </Button>
        </Popover>
      </Show>
    </div>
  )
}
