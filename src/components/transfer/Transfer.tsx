import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import { Empty } from '../empty'
import { InputField } from '../field'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface TransferItem {
  key: string
  title: JSX.Element | string
  description?: JSX.Element | string
  disabled?: boolean
}

export interface TransferProps {
  data: TransferItem[]
  targetKeys?: string[]
  defaultTargetKeys?: string[]
  titles?: [string, string]
  searchable?: boolean
  disabled?: boolean
  onChange?: (targetKeys: string[], direction: 'left' | 'right', movedKeys: string[]) => void
  class?: string
}

/** 穿梭框：左右列表 + 勾选移动 + 搜索，复选与按钮均复用基础组件 / Transfer: two lists with checkbox-driven moves and search; checkboxes and buttons reuse the base components */
export function Transfer(props: TransferProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'data',
    'targetKeys',
    'defaultTargetKeys',
    'titles',
    'searchable',
    'disabled',
    'onChange',
    'class',
  ])

  const [inner, setInner] = createSignal<string[]>(local.defaultTargetKeys ?? [])
  const [leftSelected, setLeftSelected] = createSignal<string[]>([])
  const [rightSelected, setRightSelected] = createSignal<string[]>([])
  const [leftKeyword, setLeftKeyword] = createSignal('')
  const [rightKeyword, setRightKeyword] = createSignal('')

  const target = () => local.targetKeys ?? inner()

  const leftItems = createMemo(() => {
    const keyword = leftKeyword().trim().toLowerCase()
    return local.data.filter(
      item =>
        !target().includes(item.key) &&
        (!keyword || String(item.title).toLowerCase().includes(keyword)),
    )
  })

  const rightItems = createMemo(() => {
    const keyword = rightKeyword().trim().toLowerCase()
    return local.data.filter(
      item =>
        target().includes(item.key) &&
        (!keyword || String(item.title).toLowerCase().includes(keyword)),
    )
  })

  const enabledKeys = (items: TransferItem[]) => items.filter(item => !item.disabled).map(item => item.key)

  const allLeft = () => {
    const keys = enabledKeys(leftItems())
    return keys.length > 0 && keys.every(key => leftSelected().includes(key))
  }

  const someLeft = () => leftSelected().length > 0 && !allLeft()

  const allRight = () => {
    const keys = enabledKeys(rightItems())
    return keys.length > 0 && keys.every(key => rightSelected().includes(key))
  }

  const someRight = () => rightSelected().length > 0 && !allRight()

  const move = (direction: 'left' | 'right') => {
    const moved = direction === 'right' ? leftSelected() : rightSelected()
    if (moved.length === 0) return
    const next =
      direction === 'right'
        ? [...target(), ...moved]
        : target().filter(key => !moved.includes(key))
    setInner(next)
    local.onChange?.(next, direction, moved)
    if (direction === 'right') setLeftSelected([])
    else setRightSelected([])
  }

  const renderPanel = (
    items: TransferItem[],
    selected: () => string[],
    setSelected: (keys: string[]) => void,
    all: () => boolean,
    some: () => boolean,
    title: string,
    keyword: () => string,
    setKeyword: (value: string) => void,
  ) => (
    <section class="ew-transfer__panel">
      <header class="ew-transfer__header">
        <Checkbox
          checked={all()}
          indeterminate={some()}
          disabled={local.disabled || items.length === 0}
          ariaLabel={title}
          onChange={next => setSelected(next ? enabledKeys(items) : [])}
        />
        <span class="ew-transfer__title">{title}</span>
        <span class="ew-transfer__count">{selected().length}/{items.length}</span>
      </header>
      <Show when={local.searchable}>
        <div class="ew-transfer__search">
          <InputField
            value={keyword()}
            onInput={setKeyword}
            placeholder={t.transfer.searchPlaceholder}
          />
        </div>
      </Show>
      <Show
        when={items.length > 0}
        fallback={
          <div class="ew-transfer__empty">
            <Empty size="sm" description={t.transfer.empty} />
          </div>
        }
      >
        <ul class="ew-transfer__list">
          <For each={items}>
            {item => {
              const checked = () => selected().includes(item.key)
              return (
                <li class="ew-transfer__item" classList={{ 'ew-transfer__item--checked': checked() }}>
                  <Checkbox
                    checked={checked()}
                    disabled={local.disabled || item.disabled}
                    ariaLabel={String(item.title)}
                    onChange={next =>
                      setSelected(
                        next
                          ? [...selected(), item.key]
                          : selected().filter(key => key !== item.key),
                      )
                    }
                  />
                  <div class="ew-transfer__body">
                    <div class="ew-transfer__label">{item.title}</div>
                    <Show when={item.description}>
                      <div class="ew-transfer__desc">{item.description}</div>
                    </Show>
                  </div>
                </li>
              )
            }}
          </For>
        </ul>
      </Show>
    </section>
  )

  return (
    <div class={cn('ew-transfer', local.class)}>
      {renderPanel(
        leftItems(),
        leftSelected,
        setLeftSelected,
        allLeft,
        someLeft,
        local.titles?.[0] ?? t.transfer.sourceTitle,
        leftKeyword,
        setLeftKeyword,
      )}
      <div class="ew-transfer__actions">
        <Button
          size="sm"
          disabled={local.disabled || leftSelected().length === 0}
          aria-label="move right"
          onClick={() => move('right')}
        >
          <Icon name="chevron-right" size="sm" />
        </Button>
        <Button
          size="sm"
          disabled={local.disabled || rightSelected().length === 0}
          aria-label="move left"
          onClick={() => move('left')}
        >
          <Icon name="chevron-left" size="sm" />
        </Button>
      </div>
      {renderPanel(
        rightItems(),
        rightSelected,
        setRightSelected,
        allRight,
        someRight,
        local.titles?.[1] ?? t.transfer.targetTitle,
        rightKeyword,
        setRightKeyword,
      )}
    </div>
  )
}
