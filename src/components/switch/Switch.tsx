import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { isServer, render } from 'solid-js/web'
import { Switch as RawSwitch, type SwitchOptions } from '@ew-color-picker/switch'
import { isString } from '@ew-color-picker/utils'
import { Spin } from '../spin'
import { useFormItemContext, useFormItemControlId, useFormItemField, useFieldBlur } from '../form/FormItemContext'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'
import { staticText } from '../../utils/ssr'

export interface SwitchProps {
  checked?: boolean
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md' | 'lg'
  checkedText?: string
  uncheckedText?: string
  /** 标签：整体包进 <label>，点文字也能切换 / Label: wraps the control in a <label>, so clicking the text also toggles it */
  label?: JSX.Element
  /** 开关本体的可访问名称，label 为复杂节点时使用 / Accessible name for the switch, used when label holds rich content */
  'aria-label'?: string
  id?: string
  /** 表单字段名；提供后开关自身作为表单控件提交 / Form field name; the switch itself then submits with the form */
  name?: string
  /** 表单提交值，缺省为浏览器默认的 on / Submitted value, defaults to the browser "on" */
  value?: string
  /** 表单必填标记 / Mark the control as required */
  required?: boolean
  onChange?: (checked: boolean) => void
  class?: string
}

/** 尺寸映射到 vendor 的类名 / Maps the size API to the vendor class names */
const toRawSize = (size?: SwitchProps['size']) =>
  size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'

/**
 * 开关：role=switch 语义、原生 checkbox、尺寸与禁用态、文案插槽全部由
 * @ew-color-picker/switch 提供，本组件只负责 Solid 生命周期、富文本 label 与加载态。
 * Switch: role=switch semantics, the native checkbox, sizes, disabled state and the label
 * slot all come from @ew-color-picker/switch; this component only handles the Solid
 * lifecycle, rich-text labels and the loading state.
 * 加载中的转圈与 checkedText / uncheckedText 由 Solid 渲染进 vendor 的 thumb 与 label 槽位。
 * The loading spinner and checkedText / uncheckedText are rendered by Solid into the
 * vendor thumb and label slots.
 */
export function Switch(props: SwitchProps) {
  const [local] = splitProps(props, [
    'checked',
    'disabled',
    'loading',
    'size',
    'checkedText',
    'uncheckedText',
    'label',
    'aria-label',
    'id',
    'name',
    'value',
    'required',
    'onChange',
    'class',
  ])
  const formItem = useFormItemContext()
  const formField = useFormItemField()

  /** id 缺省复用 FormItem 生成的 controlId / Fall back to the FormItem controlId when no id is given */
  const controlId = () => local.id ?? formItem?.controlId
  useFormItemControlId(() => local.id)

  const [inner, setInner] = createSignal(false)
  /** 显式 checked 优先，其次 FormItem 字段值，最后是非受控内部状态 / Explicit checked, then the FormItem field value, then the uncontrolled inner state */
  const checked = () => local.checked ?? (formField ? !!formField.value() : inner())
  /** 显式 checked 表示调用方接管，不再写入表单 / An explicit checked means the caller owns it, so the form is not written */
  const bound = () => (local.checked === undefined ? formField : undefined)
  // 加载中同样不可交互，直接复用禁用态 / Loading is non-interactive too, so it reuses the disabled state
  const inactive = () => !!local.disabled || !!local.loading
  const hasContent = () =>
    local.label !== undefined || !!local.checkedText || !!local.uncheckedText

  /** 字符串 label 直接作为开关的可访问名称 / A string label doubles as the switch's accessible name */
  const switchLabel = () =>
    local['aria-label'] ?? (isString(local.label) ? local.label : undefined)

  /** 透传属性写到原生 checkbox / Forwarded attributes land on the native checkbox */
  const buildAttrs = () => {
    const attrs: Record<string, string> = {}
    const label = switchLabel()
    if (label) attrs['aria-label'] = label
    const id = controlId()
    if (id) attrs.id = id
    return Object.keys(attrs).length > 0 ? attrs : undefined
  }

  let hostEl: HTMLSpanElement | undefined
  let instance: RawSwitch | undefined
  useFieldBlur(() => hostEl, bound)
  /** label 槽位内容：富文本标签 + 状态文案 / Label slot content: the rich label plus the state text */
  let contentEl: HTMLSpanElement | undefined
  let disposeContent: (() => void) | undefined
  let disposeLoading: (() => void) | undefined
  // 尺寸 / 类名 / 表单属性没有对应 setter，变化时重建实例 / Sizes, class names and form attributes have no setters, so the instance is rebuilt on change
  let signature = ''
  let lastHasContent: boolean | undefined

  // 逐字段序列化，保留 undefined 与空串的差异，也避免分隔符碰撞 / Serialize per field so undefined and '' stay distinct and delimiters cannot collide
  const currentSignature = () =>
    JSON.stringify([
      toRawSize(local.size),
      local.class ?? null,
      local.name ?? null,
      local.value === undefined ? null : local.value,
      !!local.required,
      controlId() ?? null,
    ])

  /** 转圈渲染进 vendor 生成的 thumb 里 / The spinner is rendered into the vendor-generated thumb */
  const mountLoading = () => {
    const thumb = instance?.getElement()?.querySelector<HTMLElement>(`.${UI_PREFIX}switch__thumb`)
    if (!thumb) return
    disposeLoading = render(
      () => (
        <Show when={local.loading}>
          <Spin size={10} />
        </Show>
      ),
      thumb,
    )
  }

  const createInstance = () => {
    if (!hostEl) return
    signature = currentSignature()
    instance = new RawSwitch({
      checked: checked(),
      label: hasContent() ? contentEl : undefined,
      disabled: inactive(),
      size: toRawSize(local.size),
      name: local.name,
      value: local.value,
      required: local.required ?? false,
      prefix: UI_PREFIX,
      className: cn('ew-switch', local.class),
      attrs: buildAttrs(),
      onChange: next => {
        setInner(next)
        bound()?.onInput(next)
        local.onChange?.(next)
        // 受控模式下父级没接受这次变化时，把原生状态拉回受控值
        // In controlled mode, pull the native state back when the parent does not accept the change
        if (local.checked !== undefined && local.checked !== next) {
          instance?.setChecked(local.checked, false)
        }
      },
    } satisfies SwitchOptions)
    instance.mount(hostEl)
    lastHasContent = hasContent()
    mountLoading()
  }

  const destroyInstance = () => {
    disposeLoading?.()
    disposeLoading = undefined
    instance?.destroy()
    instance = undefined
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染 / Clear the SSR static markup so it does not duplicate the vendor instance
    hostEl.innerHTML = ''
    contentEl = document.createElement('span')
    contentEl.className = 'ew-switch__content'
    disposeContent = render(
      () => (
        <>
          {local.label}
          <Show when={local.checkedText || local.uncheckedText}>
            <span class="ew-switch__text">
              {checked() ? local.checkedText : local.uncheckedText}
            </span>
          </Show>
        </>
      ),
      contentEl,
    )
    createInstance()
  })

  createEffect(() => {
    const next = currentSignature()
    if (!instance) return
    if (next !== signature) {
      destroyInstance()
      createInstance()
      return
    }
    if (instance.isChecked() !== checked()) instance.setChecked(checked(), false)
    instance.setDisabled(inactive())
    instance.setAttrs(buildAttrs())
    // 只在有无 label 内容之间切换时才重挂节点，避免每次状态变化都搬动 DOM
    // Re-attach the label node only when its presence flips, so state changes do not move DOM around
    const nextHasContent = hasContent()
    if (nextHasContent !== lastHasContent) {
      lastHasContent = nextHasContent
      instance.setLabel(nextHasContent && contentEl ? contentEl : '')
    }
  })

  onCleanup(() => {
    destroyInstance()
    disposeContent?.()
    disposeContent = undefined
    contentEl = undefined
  })

  // 服务端：输出静态开关，富文本 label 不参与序列化 / Server side: emit a static switch; rich labels are not serialized
  if (isServer) {
    const text = checked() ? local.checkedText : local.uncheckedText
    return (
      <span
        class="ew-switch-host"
        innerHTML={RawSwitch.renderStatic(
          withStaticPrefix({
            checked: checked(),
            label: [staticText(local.label), text].filter(Boolean).join(' '),
            disabled: inactive(),
            size: toRawSize(local.size),
            name: local.name,
            value: local.value,
            required: local.required ?? false,
            className: cn('ew-switch', local.class),
            attrs: buildAttrs(),
          } satisfies SwitchOptions),
        )}
      />
    )
  }

  return (
    <span
      class="ew-switch-host"
      ref={el => {
        hostEl = el
      }}
    />
  )
}