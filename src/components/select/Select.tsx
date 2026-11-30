import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render } from 'solid-js/web'
import {
  Select as RawSelect,
  type SelectOption as RawSelectOption,
  type SelectOptions,
} from '@ew-color-picker/select'
import { useLocale } from '../../locale'
import { type SelectOption } from '../../headless/useSelect'
import { cn } from '../../utils/cn'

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
    optionsSignature() + '|' + toRawSize(local.size) + '|' + (local.class ?? '')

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
      prefix: 'ewcp-',
      className: local.class,
      // 与旧实现保持一致：不额外引入清空按钮与长文本 tooltip
      clearable: false,
      tooltip: false,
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
    applyDisabled(local.disabled ?? false)
  })

  onCleanup(() => {
    destroyInstance()
  })

  return (
    <span
      class={cn('ew-select-host', local.full && 'ew-select-host--full')}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
