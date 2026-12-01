import { createEffect, createMemo, onCleanup, onMount, splitProps } from 'solid-js'
import { isServer } from 'solid-js/web'
import {
  InputNumber as RawInputNumber,
  type InputNumberOptions,
} from '@ew-color-picker/input-number'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { UI_PREFIX } from '../../utils/prefix'

export type InputNumberSize = 'small' | 'medium' | 'default' | 'large'
export type InputNumberStatus = 'error' | 'warning'
export type InputNumberVariant = 'outlined' | 'borderless' | 'filled' | 'underlined'
export type InputNumberChangeType = 'up' | 'down' | 'blur' | 'clear' | 'input'

export interface InputNumberChangeInfo {
  type: InputNumberChangeType
}

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 保持一致，见 src/utils/prefix.ts */
const PREFIX = UI_PREFIX

export interface NumberInputProps {
  /** 受控值；null 表示空 */
  value?: number | null
  onChange?: (value: number | null, info: InputNumberChangeInfo) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  disabled?: boolean
  readOnly?: boolean
  placeholder?: string
  size?: InputNumberSize
  /** 悬停/聚焦时展示清除按钮 */
  allowClear?: boolean
  /** false 隐藏步进按钮 */
  controls?: boolean
  /** 右侧竖排（默认）或横向 − / ＋ */
  controlsPosition?: 'right' | 'horizontal'
  keyboard?: boolean
  changeOnBlur?: boolean
  changeOnWheel?: boolean
  status?: InputNumberStatus
  variant?: InputNumberVariant
  prefixContent?: string
  suffixContent?: string
  addonBefore?: string
  addonAfter?: string
  class?: string
}

/** 空值/字符串统一成 number | null */
const toNumber = (value: number | string | null): number | null => {
  if (value === null || value === '') return null
  const next = isNumber(value) ? value : Number(value)
  return Number.isNaN(next) ? null : next
}

/**
 * 数字输入：能力由 @ew-color-picker/input-number 提供，
 * 本组件处理 Solid 生命周期、受控同步与主题化。
 */
export function NumberInput(props: NumberInputProps) {
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'min',
    'max',
    'step',
    'precision',
    'disabled',
    'readOnly',
    'placeholder',
    'size',
    'allowClear',
    'controls',
    'controlsPosition',
    'keyboard',
    'changeOnBlur',
    'changeOnWheel',
    'status',
    'variant',
    'prefixContent',
    'suffixContent',
    'addonBefore',
    'addonAfter',
    'class',
  ])

  let hostEl: HTMLDivElement | undefined
  let instance: RawInputNumber | undefined
  let syncing = false

  const emitValue = (value: number | string | null, info: InputNumberChangeInfo) => {
    if (syncing) return
    local.onChange?.(toNumber(value), info)
  }

  /** 构造参数里无法运行时更新的项，变化时重建实例 */
  const initKey = createMemo(() =>
    JSON.stringify([
      local.min,
      local.max,
      local.step,
      local.precision,
      local.readOnly,
      local.placeholder,
      local.size,
      local.allowClear,
      local.controls,
      local.controlsPosition,
      local.keyboard,
      local.changeOnBlur,
      local.changeOnWheel,
      local.status,
      local.variant,
      local.prefixContent,
      local.suffixContent,
      local.addonBefore,
      local.addonAfter,
    ]),
  )

  let lastKey = ''

  /** 运行时实例与 SSR 静态标记共用的参数 */
  const buildOptions = (): Record<string, unknown> => ({
    prefix: PREFIX,
    value: local.value ?? null,
    min: local.min,
    max: local.max,
    step: local.step,
    precision: local.precision,
    disabled: local.disabled ?? false,
    readOnly: local.readOnly,
    placeholder: local.placeholder,
    size: local.size,
    allowClear: local.allowClear,
    controls: local.controls,
    controlsPosition: local.controlsPosition,
    keyboard: local.keyboard,
    changeOnBlur: local.changeOnBlur,
    changeOnWheel: local.changeOnWheel,
    status: local.status,
    variant: local.variant,
    prefixContent: local.prefixContent,
    suffixContent: local.suffixContent,
    addonBefore: local.addonBefore,
    addonAfter: local.addonAfter,
  })

  /** 去掉 undefined，避免覆盖 ew-color-picker 的默认值 */
  const definedOptions = () =>
    Object.fromEntries(Object.entries(buildOptions()).filter(([, value]) => value !== undefined))

  const mount = () => {
    if (!hostEl) return
    instance = new RawInputNumber({
      ...definedOptions(),
      onChange: emitValue,
    } as InputNumberOptions)
    const element = instance.getElement()
    if (element) hostEl.replaceChildren(element)
  }

  onMount(() => {
    mount()
    lastKey = initKey()
  })

  createEffect(() => {
    const key = initKey()
    if (!instance || key === lastKey) return
    lastKey = key
    instance.destroy()
    instance = undefined
    mount()
  })

  // 外部 value 变化 → 同步到输入框
  createEffect(() => {
    const next = local.value ?? null
    if (!instance) return
    if (toNumber(instance.getValue()) === next) return
    syncing = true
    instance.setValue(next)
    queueMicrotask(() => {
      syncing = false
    })
  })

  createEffect(() => {
    instance?.setDisabled(local.disabled ?? false)
  })

  createEffect(() => {
    instance?.setReadOnly(local.readOnly ?? false)
  })

  onCleanup(() => {
    instance?.destroy()
    instance = undefined
  })

  // 服务端：输出 vendor 静态标记，首屏即有输入框与数值
  // 客户端 mount 用 replaceChildren，会一并清掉静态标记
  if (isServer) {
    return (
      <div
        class={cn('ew-number-field', local.class)}
        innerHTML={RawInputNumber.renderStatic(definedOptions() as InputNumberOptions)}
      />
    )
  }

  return (
    <div
      ref={el => {
        hostEl = el
      }}
      class={cn('ew-number-field', local.class)}
    />
  )
}
