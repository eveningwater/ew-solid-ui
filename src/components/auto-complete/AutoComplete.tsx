import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { InputField } from '../field'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface AutoCompleteOption {
  value: string
  label?: JSX.Element | string
  disabled?: boolean
}

export interface AutoCompleteProps {
  options: AutoCompleteOption[]
  value?: string
  onInput?: (value: string) => void
  onSelect?: (option: AutoCompleteOption) => void
  placeholder?: string
  disabled?: boolean
  /** 自定义过滤，默认按 value 包含匹配（忽略大小写） / Custom filter; defaults to a case-insensitive "contains" match on value */
  filter?: (input: string, option: AutoCompleteOption) => boolean
  class?: string
}

/** 自动完成：输入框 + 下拉候选，支持键盘上下选择与 Enter 确认 / AutoComplete: an input with a dropdown of options, supporting arrow-key navigation and Enter to confirm */
export function AutoComplete(props: AutoCompleteProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'options',
    'value',
    'onInput',
    'onSelect',
    'placeholder',
    'disabled',
    'filter',
    'class',
  ])

  const [inner, setInner] = createSignal('')
  const [open, setOpen] = createSignal(false)
  const [active, setActive] = createSignal(-1)

  const value = () => local.value ?? inner()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转，间距与 CSS 的 4px 一致 / Flips up near the viewport bottom; the gap matches the 4px in CSS
  const { setRootEl, dropUp } = useDropUp(open, '.ew-auto-complete__panel', () => 'start', 4)

  const filtered = createMemo(() => {
    const keyword = value().trim().toLowerCase()
    if (!keyword) return local.options
    return local.options.filter(option =>
      local.filter
        ? local.filter(value(), option)
        : option.value.toLowerCase().includes(keyword),
    )
  })

  const update = (next: string) => {
    setInner(next)
    local.onInput?.(next)
    setOpen(true)
    setActive(-1)
  }

  const pick = (option: AutoCompleteOption) => {
    if (option.disabled) return
    setInner(option.value)
    local.onInput?.(option.value)
    local.onSelect?.(option)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open() && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive(index => Math.min(index + 1, filtered().length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && active() >= 0) {
      event.preventDefault()
      const option = filtered()[active()]
      if (option) pick(option)
    }
  }

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-auto-complete', local.class)}
    >
      <InputField
        value={value()}
        disabled={local.disabled}
        placeholder={local.placeholder}
        onInput={update}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <Show when={open() && !local.disabled}>
        <div
          class="ew-auto-complete__panel"
          classList={{ 'ew-auto-complete__panel--top': dropUp() }}
          data-ew-popover
        >
          <Show
            when={filtered().length > 0}
            fallback={<div class="ew-auto-complete__empty">{t.autoComplete.empty}</div>}
          >
            <ul class="ew-auto-complete__list" role="listbox">
              <For each={filtered()}>
                {(option, index) => (
                  <li>
                    <Button
                      variant="text"
                      role="option"
                      aria-selected={index() === active()}
                      class={cn('ew-auto-complete__option', {
                        'ew-auto-complete__option--active': index() === active(),
                      })}
                      disabled={option.disabled}
                      onMouseDown={event => event.preventDefault()}
                      onMouseEnter={() => setActive(index())}
                      onClick={() => pick(option)}
                    >
                      {option.label ?? option.value}
                    </Button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
      </Show>
    </div>
  )
}
