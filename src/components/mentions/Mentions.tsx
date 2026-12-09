import { For, Show, createMemo, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { TextareaField } from '../field'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { createFrameScheduler } from '../../utils/dom'

export interface MentionItem {
  key: string
  label?: JSX.Element | string
  /** 插入文本与过滤关键字，缺省用 label / Text inserted and used as the filter keyword; falls back to label */
  value?: string
  disabled?: boolean
}

export interface MentionsProps {
  value: string
  onChange?: (value: string) => void
  items: MentionItem[]
  /** 触发字符，默认 @ / Trigger character, defaults to @ */
  trigger?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  onSelect?: (item: MentionItem, value: string) => void
  class?: string
}

const textOf = (item: MentionItem) =>
  item.value ?? (isString(item.label) ? item.label : item.key)

/** 提及输入：TextareaField + 触发字符下拉，键盘上下 / Enter 选择 / Mention input: TextareaField plus a trigger dropdown, with arrow keys and Enter to pick */
export function Mentions(props: MentionsProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'items',
    'trigger',
    'placeholder',
    'rows',
    'disabled',
    'onSelect',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
  const [query, setQuery] = createSignal('')
  const [active, setActive] = createSignal(0)
  const [tokenStart, setTokenStart] = createSignal(-1)
  let rootEl: HTMLDivElement | undefined

  const trigger = () => local.trigger ?? '@'

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转，间距与 CSS 的 4px 一致 / Flips up near the viewport bottom; the gap matches the 4px in CSS
  const { setRootEl, dropUp } = useDropUp(open, '.ew-mentions__panel', () => 'start', 4)

  const filtered = createMemo(() => {
    const keyword = query().toLowerCase()
    if (!keyword) return local.items
    return local.items.filter(item => textOf(item).toLowerCase().includes(keyword))
  })

  /** 从光标位置向前找触发字符；触发符前必须是行首或空白，避免邮箱等误触发 / Scan backwards from the caret for the trigger character; it must sit at the line start or after whitespace so emails do not trigger it */
  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart ?? 0
    const before = el.value.slice(0, caret)
    const index = before.lastIndexOf(trigger())
    if (index < 0) return null
    const token = before.slice(index + trigger().length)
    if (/[\s\n]/.test(token)) return null
    const prev = before[index - 1]
    if (prev && !/\s/.test(prev)) return null
    return { start: index, query: token, caret }
  }

  const onInput = (value: string, event: Event) => {
    const el = event.currentTarget as HTMLTextAreaElement
    local.onChange?.(value)
    const found = detect(el)
    if (!found) {
      setOpen(false)
      return
    }
    setTokenStart(found.start)
    setQuery(found.query)
    setActive(0)
    setOpen(true)
  }

  // 同一帧内的聚焦动作合并处理，统一走 createFrameScheduler / Coalesce focus work into one frame through createFrameScheduler
  let pendingFocus: (() => void) | undefined
  const focusScheduler = createFrameScheduler(() => {
    const action = pendingFocus
    pendingFocus = undefined
    action?.()
  })
  onCleanup(() => focusScheduler.cancel())

  const pick = (item: MentionItem) => {
    if (item.disabled) return
    const el = rootEl?.querySelector('textarea')
    if (!el) return
    const start = tokenStart()
    if (start < 0) return
    const caret = el.selectionStart ?? el.value.length
    const insert = `${trigger()}${textOf(item)} `
    const next = el.value.slice(0, start) + insert + el.value.slice(caret)
    local.onChange?.(next)
    local.onSelect?.(item, next)
    setOpen(false)
    const pos = start + insert.length
    pendingFocus = () => {
      el.focus()
      el.setSelectionRange(pos, pos)
    }
    focusScheduler.schedule()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open()) return
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive(index => Math.min(index + 1, Math.max(filtered().length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const item = filtered()[active()]
      if (item) pick(item)
    }
  }

  return (
    <div
      ref={el => {
        rootEl = el
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-mentions', local.class)}
    >
      <TextareaField
        value={local.value}
        rows={local.rows ?? 3}
        placeholder={local.placeholder}
        disabled={local.disabled}
        onInput={onInput}
        onKeyDown={onKeyDown}
      />
      <Show when={open() && !local.disabled}>
        <div
          class="ew-mentions__panel"
          classList={{ 'ew-mentions__panel--top': dropUp() }}
          data-ew-popover
        >
          <Show
            when={filtered().length > 0}
            fallback={<div class="ew-mentions__empty">{t.mentions.empty}</div>}
          >
            <ul class="ew-mentions__list" role="listbox">
              <For each={filtered()}>
                {(item, index) => (
                  <li>
                    <Button
                      variant="text"
                      role="option"
                      aria-selected={index() === active()}
                      class={cn('ew-mentions__option', {
                        'ew-mentions__option--active': index() === active(),
                      })}
                      disabled={item.disabled}
                      onMouseDown={event => event.preventDefault()}
                      onMouseEnter={() => setActive(index())}
                      onClick={() => pick(item)}
                    >
                      {item.label ?? textOf(item)}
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
