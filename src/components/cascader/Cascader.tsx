import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface CascaderOption {
  value: string
  label: JSX.Element | string
  disabled?: boolean
  children?: CascaderOption[]
}

export interface CascaderProps {
  options: CascaderOption[]
  /** 受控值：从根到叶子的 value 路径 / Controlled value: the value path from root to leaf */
  value?: string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  class?: string
}

/** 级联选择：多列面板逐级展开，选中叶子后提交 / Cascader: columns expand level by level and the value is committed once a leaf is picked */
export function Cascader(props: CascaderProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'options',
    'value',
    'onChange',
    'placeholder',
    'disabled',
    'clearable',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
  const [path, setPath] = createSignal<string[]>([])
  const [inner, setInner] = createSignal<string[]>([])

  const value = () => local.value ?? inner()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转 / Flips up when the panel would run past the viewport bottom
  const { setRootEl, dropUp } = useDropUp(open, '.ew-cascader__panel', () => 'start')

  const columns = () => {
    const cols: CascaderOption[][] = [local.options]
    let nodes = local.options
    for (const key of path()) {
      const found = nodes.find(option => option.value === key)
      if (!found?.children?.length) break
      cols.push(found.children)
      nodes = found.children
    }
    return cols
  }

  const labels = () => {
    const result: (JSX.Element | string)[] = []
    let nodes = local.options
    for (const key of value()) {
      const found = nodes.find(option => option.value === key)
      if (!found) break
      result.push(found.label)
      nodes = found.children ?? []
    }
    return result
  }

  const commit = (next: string[]) => {
    setInner(next)
    local.onChange?.(next)
    setOpen(false)
  }

  const pick = (level: number, option: CascaderOption) => {
    if (option.disabled) return
    const next = [...path().slice(0, level), option.value]
    setPath(next)
    if (!option.children?.length) commit(next)
  }

  const toggle = () => {
    if (local.disabled) return
    if (open()) {
      setOpen(false)
      return
    }
    setPath(value())
    setOpen(true)
  }

  const clear = () => {
    setInner([])
    local.onChange?.([])
  }

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-cascader', local.class)}
    >
      <div class="ew-cascader__field">
        {/* 触发器是输入框外观的复合控件，用 plain 变体接管外观，语义与禁用行为交给 Button / The trigger looks like an input but is a composite control: the plain variant owns the visuals while semantics and disabled behavior come from Button */}
        <Button
          variant="plain"
          class={cn('ew-cascader__trigger', {
            'ew-cascader__trigger--open': open(),
            'ew-cascader__trigger--placeholder': value().length === 0,
            'ew-cascader__trigger--clearable': !!local.clearable && value().length > 0,
          })}
          disabled={local.disabled}
          aria-haspopup="listbox"
          aria-expanded={open()}
          onClick={toggle}
        >
          <span class="ew-cascader__value">
            <Show when={labels().length > 0} fallback={local.placeholder ?? t.cascader.placeholder}>
              <For each={labels()}>
                {(label, index) => (
                  <>
                    <Show when={index() > 0}>
                      <span class="ew-cascader__separator">/</span>
                    </Show>
                    <span class="ew-cascader__label">{label}</span>
                  </>
                )}
              </For>
            </Show>
          </span>
          <Icon name="chevron-right" size="sm" class="ew-cascader__arrow" />
        </Button>
        <Show when={local.clearable && value().length > 0}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-cascader__clear"
            aria-label="clear"
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          class="ew-cascader__panel"
          classList={{ 'ew-cascader__panel--top': dropUp() }}
          data-ew-popover
        >
          <For each={columns()}>
            {(column, level) => (
              <ul class="ew-cascader__column" role="listbox">
                <Show when={column.length > 0} fallback={<li class="ew-cascader__empty">{t.cascader.empty}</li>}>
                  <For each={column}>
                    {option => (
                      <li>
                        <Button
                          variant="text"
                          role="option"
                          aria-selected={path()[level()] === option.value}
                          class={cn('ew-cascader__option', {
                            'ew-cascader__option--active': path()[level()] === option.value,
                            'ew-cascader__option--selected': value()[level()] === option.value,
                          })}
                          disabled={option.disabled}
                          onClick={() => pick(level(), option)}
                        >
                          <span class="ew-cascader__option-label">{option.label}</span>
                          <Show when={option.children?.length}>
                            <Icon name="chevron-right" size="xs" />
                          </Show>
                        </Button>
                      </li>
                    )}
                  </For>
                </Show>
              </ul>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
