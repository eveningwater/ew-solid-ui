import { createEffect, onCleanup, onMount, splitProps } from 'solid-js'
import { createEwColorPicker } from '@ew-color-picker/ew-color-picker'
import { colorRgbaToHex } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { normalizeHex } from '../../utils/color'

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 必须保持一致 */
const PREFIX = 'ewcp-'

/** 值的默认色，同时作为 picker 初始化色 */
const FALLBACK_COLOR = '#9a5b33'

export interface ColorPickerProps {
  label?: string
  /** 当前色值，规范化后的 #rrggbb；空字符串表示未设置 */
  value: string
  onChange: (value: string) => void
  /** 预置色板 */
  presets?: string[]
  /** 渲染渐变选择器（ew-color-picker 的 gradient 插件），此时 value 为 CSS 渐变字符串 */
  gradient?: boolean
  disabled?: boolean
  class?: string
}

const toHex = (color: string): string => {
  const direct = normalizeHex(color)
  if (direct) return direct
  // 面板 / 色相 / 输入框都可能回传 rgb()/rgba() 字符串
  const converted = normalizeHex(colorRgbaToHex(color))
  return converted ?? color
}

/**
 * 颜色选择器：能力完全交给 ew-color-picker，本组件只负责
 * Solid 生命周期、受控同步、主题化样式与回调规范化。
 */
export function ColorPicker(props: ColorPickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'label',
    'value',
    'onChange',
    'presets',
    'gradient',
    'disabled',
    'class',
  ])

  let hostEl: HTMLDivElement | undefined
  let picker: ReturnType<typeof createEwColorPicker> | undefined
  // 外部同步色值时置位，避免把程序化更新当成用户操作回传
  let syncing = false

  const emitChange = (color: string) => {
    if (syncing) return
    const hex = toHex(color)
    if (hex === normalizeHex(local.value)) return
    local.onChange(hex)
  }

  /** 渐变模式回传的是完整 CSS 渐变，不做 hex 规范化 */
  const emitGradient = (css: string) => {
    if (syncing) return
    if (css === local.value) return
    local.onChange(css)
  }

  onMount(() => {
    if (!hostEl) return
    picker = createEwColorPicker({
      el: hostEl,
      prefix: PREFIX,
      defaultColor: normalizeHex(local.value) ?? FALLBACK_COLOR,
      predefineColor: local.presets ?? [],
      disabled: local.disabled ?? false,
      hueDirection: 'vertical',
      alphaDirection: '',
      autoPanelPosition: true,
      panelMode: window.matchMedia('(max-width: 640px)').matches ? 'mini' : 'medium',
      clearText: t.colorPicker.clear,
      sureText: t.colorPicker.confirm,
      // 渐变模式下只认 gradientChange，避免 stop 的 hex 覆盖整段渐变
      changeColor: local.gradient ? undefined : (color: string) => emitChange(color),
      // 点「确定」时再兜底回传一次，覆盖只改输入框未拖动的情况
      sure: local.gradient ? undefined : (color: string) => emitChange(color),
      // 渐变模式：交给 ew-color-picker 内置的 gradient 插件渲染
      ...(local.gradient
        ? {
            showGradient: true,
            gradient: local.value || undefined,
            gradientChange: (css: string) => emitGradient(css),
          }
        : {}),
      clear: () => {
        if (syncing) return
        local.onChange('')
      },
    } as Parameters<typeof createEwColorPicker>[0])
  })

  // 外部 value 变化 → 同步到面板（渐变值由插件自己维护，不做颜色同步）
  createEffect(() => {
    if (local.gradient) return
    const next = normalizeHex(local.value)
    if (!picker || !next) return
    if (normalizeHex(toHex(picker.getColor())) === next) return
    syncing = true
    picker.setColor(next)
    queueMicrotask(() => {
      syncing = false
    })
  })

  // 运行时的 disabled 变化由 .ew-color-field--disabled 的 pointer-events 兜住，
  // 不再调用 updateOptions（其签名只接受字符串值，改动 disabled 并不可靠）
  onCleanup(() => {
    picker?.destroy()
    picker = undefined
  })

  return (
    <div
      class={cn('ew-color-field', local.disabled && 'ew-color-field--disabled', local.class)}
    >
      {local.label && <span class="ew-color-field__label">{local.label}</span>}
      <div
        class="ew-color-field__body ewcp-scope"
        ref={el => {
          hostEl = el
        }}
      />
    </div>
  )
}
