import { createEffect, onCleanup, onMount, splitProps } from 'solid-js'
import { createEwColorPicker } from '@ew-color-picker/ew-color-picker'
import type { PredefineColor, PredefineColorGroup } from '@ew-color-picker/core'
import { colorRgbaToHex } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { normalizeHex } from '../../utils/color'

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 必须保持一致 / Must stay identical to PREFIX in scripts/vendor-color-picker-css.mjs */
const PREFIX = 'ewcp-'

/** 值的默认色，同时作为 picker 初始化色 / Default color, also used to initialize the picker */
const FALLBACK_COLOR = '#9a5b33'

/** ew-color-picker 的构造选项，去掉由本组件接管的 el / prefix 与事件回调 / Constructor options of ew-color-picker without el, prefix and the callbacks this component owns */
export type ColorPickerRawOptions = Omit<
  Exclude<Parameters<typeof createEwColorPicker>[0], string | HTMLElement | undefined>,
  'el' | 'prefix' | 'changeColor' | 'sure' | 'clear'
>

/** 预置色：字符串、带文案的单色或分组色板 / Presets: a color string, a labelled color or a grouped palette */
export type ColorPickerPreset = string | PredefineColor | PredefineColorGroup

/** 颜色模式切换器的模式 / Color mode shown by the switcher */
export type ColorPickerMode = 'hex' | 'rgb' | 'hsl'

export interface ColorPickerProps {
  label?: string
  /** 当前色值，规范化后的 #rrggbb；空字符串表示未设置 / Current color as a normalized #rrggbb; an empty string means unset */
  value: string
  onChange: (value: string) => void
  /** 预置色板，支持字符串、带文案单色与分组色板 / Preset swatches: strings, labelled colors or grouped palettes */
  presets?: ColorPickerPreset[]
  /** 渲染渐变选择器（ew-color-picker 的 gradient 插件），此时 value 为 CSS 渐变字符串 / Render the gradient picker (ew-color-picker's gradient plugin); value is then a CSS gradient string */
  gradient?: boolean
  disabled?: boolean
  /** 显示 Hex / RGB / HSL 模式切换器，默认 false / Render the Hex / RGB / HSL mode switcher, defaults to false */
  colorMode?: boolean
  /** 模式切换器的初始模式，默认 hex / Initial mode of the switcher, defaults to hex */
  defaultColorMode?: ColorPickerMode
  /** 显示复制颜色按钮，默认沿用上游的 true / Render the copy-color button, defaults to upstream's true */
  copyable?: boolean
  /** 显示吸管取色按钮，默认沿用上游的 true；仅支持 EyeDropper API 的浏览器会渲染 / Render the eyedropper button, defaults to upstream's true; only rendered where the EyeDropper API exists */
  eyedropper?: boolean
  /** 一次交互结束（拖拽结束 / 输入提交 / 色板点击 / 确定）后回调，纯色模式生效 / Fires once an interaction ends (drag end, input commit, swatch click, confirm) in solid mode */
  onChangeComplete?: (value: string) => void
  /**
   * 透传给 ew-color-picker 的其余选项，挂载时读取一次。
   * 例如 panelMode / panelPlacement / autoPanelPosition / hueDirection / alphaDirection /
   * appendTo / boundary / isClickOutside / togglePickerAnimation / pickerAnimationTime。
   * 注意 value / presets / disabled 请用上面的专用属性，它们需要运行时同步。
   * Extra options forwarded to ew-color-picker, read once at mount.
   * Prefer the dedicated props above for value / presets / disabled because they sync at runtime.
   */
  options?: ColorPickerRawOptions
  class?: string
}

const toHex = (color: string): string => {
  const direct = normalizeHex(color)
  if (direct) return direct
  // 面板 / 色相 / 输入框都可能回传 rgb()/rgba() 字符串 / The panel, hue slider and inputs may all return rgb()/rgba() strings
  const converted = normalizeHex(colorRgbaToHex(color))
  return converted ?? color
}

/**
 * 颜色选择器：能力完全交给 ew-color-picker，本组件只负责
 * Solid 生命周期、受控同步、主题化样式与回调规范化。
 * Color picker: all behavior is delegated to ew-color-picker; this component only
 * handles the Solid lifecycle, controlled syncing, themed styles and callback normalization.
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
    'colorMode',
    'defaultColorMode',
    'copyable',
    'eyedropper',
    'onChangeComplete',
    'options',
    'class',
  ])

  let hostEl: HTMLDivElement | undefined
  let picker: ReturnType<typeof createEwColorPicker> | undefined
  // 外部同步色值时置位，避免把程序化更新当成用户操作回传 / Set while syncing a color from outside so programmatic updates are not emitted as user actions
  let syncing = false

  const emitChange = (color: string) => {
    if (syncing) return
    const hex = toHex(color)
    if (hex === normalizeHex(local.value)) return
    local.onChange(hex)
  }

  /** 渐变模式回传的是完整 CSS 渐变，不做 hex 规范化 / Gradient mode emits a full CSS gradient, so no hex normalization is applied */
  const emitGradient = (css: string) => {
    if (syncing) return
    if (css === local.value) return
    local.onChange(css)
  }

  onMount(() => {
    if (!hostEl) return
    picker = createEwColorPicker({
      defaultColor: normalizeHex(local.value) ?? FALLBACK_COLOR,
      predefineColor: local.presets ?? [],
      disabled: local.disabled ?? false,
      hueDirection: 'vertical',
      alphaDirection: '',
      autoPanelPosition: true,
      panelMode: window.matchMedia('(max-width: 640px)').matches ? 'mini' : 'medium',
      clearText: t.colorPicker.clear,
      sureText: t.colorPicker.confirm,
      // 渐变模式下只认 gradientChange，避免 stop 的 hex 覆盖整段渐变 / In gradient mode only gradientChange is used so a stop's hex cannot overwrite the whole gradient
      changeColor: local.gradient ? undefined : (color: string) => emitChange(color),
      // 点「确定」时再兜底回传一次，覆盖只改输入框未拖动的情况 / Emit once more on confirm to cover edits made only in the inputs without dragging
      sure: local.gradient ? undefined : (color: string) => emitChange(color),
      // 渐变模式：交给 ew-color-picker 内置的 gradient 插件渲染 / Gradient mode: rendered by ew-color-picker's built-in gradient plugin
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
      // 2.0.27 新增能力：模式切换、复制颜色、吸管取色与交互结束回调
      // Capabilities added in 2.0.27: color modes, copy, eyedropper and interaction-complete callback
      ...(local.colorMode !== undefined ? { showColorMode: local.colorMode } : {}),
      ...(local.defaultColorMode ? { defaultMode: local.defaultColorMode } : {}),
      ...(local.copyable !== undefined ? { showCopyColor: local.copyable } : {}),
      ...(local.eyedropper !== undefined ? { showEyedropper: local.eyedropper } : {}),
      changeCompleteColor: local.gradient
        ? undefined
        : (color: string) => local.onChangeComplete?.(toHex(color)),
      // 使用方传入的底层选项优先，但 el / prefix 必须由本组件掌控
      // Caller options win, while el and prefix stay owned by this component
      ...local.options,
      el: hostEl,
      prefix: PREFIX,
    } as Parameters<typeof createEwColorPicker>[0])
  })

  // 外部 value 变化 → 同步到面板（渐变值由插件自己维护，不做颜色同步） / External value changes sync into the panel (gradients are maintained by the plugin and not synced)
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
  // Runtime disabled changes are covered by pointer-events on .ew-color-field--disabled;
  // updateOptions is not called anymore (it only accepts string values, so toggling disabled is unreliable)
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
