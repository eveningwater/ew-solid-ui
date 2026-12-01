import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render, isServer } from 'solid-js/web'
import {
  Select as RawSelect,
  type SelectOption as RawSelectOption,
  type SelectOptions,
} from '@ew-color-picker/select'
import { useLocale } from '../../locale'
import { type SelectOption } from '../../headless/useSelect'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'

export type { SelectOption }

export interface SelectProps {
  value: string
  options: SelectOption[]
  placeholder?: string
  onSelect: (value: string) => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  full?: boolean
  /** 自定义选项/选中项的展示内容 */
  renderLabel?: (option: SelectOption) => JSX.Element
  /** 开启搜索过滤 */
  filterable?: boolean
  /** 关键词变化回调；remote 模式下由使用方自行过滤 options */
  onSearch?: (query: string) => void
  /** 远程搜索：本地不过滤，只触发 onSearch */
  remote?: boolean
  /** 搜索防抖（ms），默认 300 */
  searchDelay?: number
  /** 搜索框位置，默认 trigger */
  searchPosition?: 'trigger' | 'dropdown' | 'all'
  /** 无数据文案，默认取 locale */
  emptyText?: string
  /** 搜索无匹配文案，默认取 locale */
  noMatchText?: string
  /** 加载态 */
  loading?: boolean
  /** 加载中文案，默认取 locale */
  loadingText?: string
  class?: string
}

const toRawSize = (size?: SelectProps['size']) =>
  size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'

/**
 * 下拉选择：下拉结构、键盘导航、ARIA、浮层定位全部由 @ew-color-picker/select 提供，
 * 本组件负责把 options（含 renderLabel）渲染成节点并同步受控值。
 */
export function Select(props: SelectProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'options',
    'placeholder',
    'onSelect',
    'disabled',
    'size',
    'full',
    'renderLabel',
    'filterable',
    'onSearch',
    'remote',
    'searchDelay',
    'searchPosition',
    'emptyText',
    'noMatchText',
    'loading',
    'loadingText',
    'class',
  ])

  let hostEl: HTMLSpanElement | undefined
  let instance: RawSelect | undefined
  let itemDisposers: Array<() => void> = []
  // 尺寸 / class 变化没有对应 setter，需要重建
  let signature = ''
  // vendor 的 setDisabled(false) 会写成 disabled="false"（仍被浏览器视为禁用），需要手动清理
  let lastDisabled: boolean | undefined

  /** 同步禁用态，并修正 vendor 对 disabled="false" 的处理 */
  const applyDisabled = (disabled: boolean) => {
    if (!instance || lastDisabled === disabled) return
    lastDisabled = disabled
    instance.setDisabled(disabled)
    if (!disabled) {
      instance.getElement()?.querySelector<HTMLElement>('[disabled]')?.removeAttribute('disabled')
    }
  }

  const optionsSignature = () =>
    JSON.stringify(
      local.options.map(option => [option.value, option.label, option.disabled ?? false]),
    ) + String(!!local.renderLabel)

  const currentSignature = () =>
    optionsSignature() +
    '|' +
    toRawSize(local.size) +
    '|' +
    (local.class ?? '') +
    // 以下选项没有对应 setter，变化时需要重建实例
    '|' +
    JSON.stringify([
      local.filterable ?? false,
      local.remote ?? false,
      local.searchDelay ?? null,
      local.searchPosition ?? 'trigger',
      local.emptyText ?? '',
      local.noMatchText ?? '',
      local.loadingText ?? '',
    ])

  const buildItems = (): RawSelectOption[] => {
    itemDisposers.forEach(dispose => dispose())
    itemDisposers = []
    return local.options.map(option => {
      // renderLabel 或富文本 label 都需要真实节点，交给 Solid 渲染并保持响应式
      const node = document.createElement('span')
      node.className = 'ew-select__label-content'
      itemDisposers.push(render(() => local.renderLabel?.(option) ?? option.label, node))
      return {
        label: node,
        value: option.value,
        disabled: option.disabled,
      }
    })
  }

  const createInstance = () => {
    if (!hostEl) return
    signature = currentSignature()
    instance = new RawSelect({
      value: local.value,
      items: buildItems(),
      placeholder: local.placeholder ?? t.select.placeholder,
      disabled: local.disabled ?? false,
      size: toRawSize(local.size),
      prefix: UI_PREFIX,
      className: local.class,
      // 与旧实现保持一致：不额外引入清空按钮与长文本 tooltip
      clearable: false,
      tooltip: false,
      filterable: local.filterable ?? false,
      remote: local.remote ?? false,
      searchDelay: local.searchDelay,
      searchPosition: local.searchPosition,
      emptyText: local.emptyText ?? t.select.empty,
      noMatchText: local.noMatchText ?? t.select.noMatch,
      loading: local.loading ?? false,
      loadingText: local.loadingText ?? t.select.loading,
      onSearch: query => local.onSearch?.(query),
      onChange: value => local.onSelect(String(value)),
    } satisfies SelectOptions)
    instance.mount(hostEl)
    lastDisabled = local.disabled ?? false
  }

  const destroyInstance = () => {
    instance?.destroy()
    instance = undefined
    itemDisposers.forEach(dispose => dispose())
    itemDisposers = []
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染
    hostEl.innerHTML = ''
    createInstance()
  })

  createEffect(() => {
    // 读取依赖，保证 options / size / class 变化能被追踪
    const next = currentSignature()
    if (!instance) return
    if (next !== signature) {
      destroyInstance()
      createInstance()
      return
    }
    if (instance.getValue() !== local.value) instance.setValue(local.value, false)
    instance.setPlaceholder(local.placeholder ?? t.select.placeholder)
    instance.setLoading(local.loading ?? false)
    applyDisabled(local.disabled ?? false)
  })

  onCleanup(() => {
    destroyInstance()
  })

  // 服务端：输出静态下拉触发器与选项，renderLabel 的富内容不参与序列化
  if (isServer) {
    return (
      <span
        class={cn('ew-select-host', local.full && 'ew-select-host--full')}
        innerHTML={RawSelect.renderStatic(
          withStaticPrefix({
            value: local.value,
            items: local.options.map(option => ({
              label: option.label,
              value: option.value,
              disabled: option.disabled,
            })),
            placeholder: local.placeholder ?? t.select.placeholder,
            disabled: local.disabled ?? false,
            size: toRawSize(local.size),
            className: local.class,
            // 与运行时保持一致：不引入清空按钮与 tooltip
            clearable: false,
            tooltip: false,
            emptyText: local.emptyText ?? t.select.empty,
            noMatchText: local.noMatchText ?? t.select.noMatch,
            loading: local.loading ?? false,
            loadingText: local.loadingText ?? t.select.loading,
          } satisfies SelectOptions),
        )}
      />
    )
  }

  return (
    <span
      class={cn('ew-select-host', local.full && 'ew-select-host--full')}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
