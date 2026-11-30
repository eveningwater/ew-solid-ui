import { For, Show, createMemo, createSignal, onCleanup, onMount } from 'solid-js'
import { Button, Icon, InputField } from 'ew-solid-ui'
import { entries, navGroups } from '../registry'
import { pick, type Lang } from '../types'

export interface DocSearchProps {
  lang: Lang
  onSelect: (id: string) => void
  class?: string
}

/** 组件搜索：按名称、id、描述匹配，方向键选择 + Enter 跳转 */
export function DocSearch(props: DocSearchProps) {
  const [query, setQuery] = createSignal('')
  const [open, setOpen] = createSignal(false)
  const [cursor, setCursor] = createSignal(0)
  let root: HTMLDivElement | undefined

  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  const groupLabel = (id: string) => {
    const group = navGroups.find(item => item.id === id)
    return group ? (props.lang === 'zh' ? group.zh : group.en) : ''
  }

  const results = createMemo(() => {
    const keyword = query().trim().toLowerCase()
    if (!keyword) return []
    return entries
      .filter(entry =>
        [entry.id, entry.name.zh, entry.name.en, entry.desc.zh, entry.desc.en].some(value =>
          value.toLowerCase().includes(keyword),
        ),
      )
      .slice(0, 8)
  })

  const close = () => {
    setOpen(false)
    setCursor(0)
  }

  const choose = (id: string) => {
    props.onSelect(id)
    setQuery('')
    close()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      close()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setCursor(value => Math.min(value + 1, Math.max(results().length - 1, 0)))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setCursor(value => Math.max(value - 1, 0))
      return
    }
    if (event.key === 'Enter') {
      const target = results()[cursor()]
      if (target) {
        event.preventDefault()
        choose(target.id)
      }
    }
  }

  onMount(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    onCleanup(() => document.removeEventListener('pointerdown', onPointerDown))
  })

  return (
    <div class={`doc-search${props.class ? ` ${props.class}` : ''}`} ref={root}>
      <InputField
        size="sm"
        type="search"
        class="doc-search__field"
        aria-label={t('搜索组件', 'Search components')}
        placeholder={t('搜索组件…', 'Search components…')}
        value={query()}
        prefix={<Icon name="search" size="sm" />}
        onInput={value => {
          setQuery(value)
          setCursor(0)
          setOpen(true)
        }}
        onFocus={() => {
          if (query().trim()) setOpen(true)
        }}
        onKeyDown={onKeyDown}
      />
      <Show when={open() && query().trim()}>
        <ul class="doc-search__list" role="listbox">
          <Show
            when={results().length}
            fallback={
              <li class="doc-search__empty">{t('没有找到相关组件', 'No components found')}</li>
            }
          >
            <For each={results()}>
              {(entry, index) => (
                <li onMouseEnter={() => setCursor(index())}>
                  <Button
                    variant="ghost"
                    size="sm"
                    role="option"
                    aria-selected={index() === cursor()}
                    class={`doc-search__item${index() === cursor() ? ' is-active' : ''}`}
                    onClick={() => choose(entry.id)}
                  >
                    <span class="doc-search__name">{pick(entry.name, props.lang)}</span>
                    <span class="doc-search__group">{groupLabel(entry.group)}</span>
                  </Button>
                </li>
              )}
            </For>
          </Show>
        </ul>
      </Show>
    </div>
  )
}
