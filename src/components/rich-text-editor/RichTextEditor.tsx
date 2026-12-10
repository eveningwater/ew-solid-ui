import {
  Show,
  createEffect,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
  type JSX,
} from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { Spin } from '../spin'
import {
  defaultContentEditableAdapter,
  type RichTextAdapter,
  type RichTextAdapterInstance,
} from './adapters'

export interface RichTextEditorProps {
  /** 编辑器适配器，默认内置 contenteditable / Editor adapter; defaults to the built-in contenteditable one */
  adapter?: RichTextAdapter
  /** 受控值 / Controlled value */
  value?: string
  /** 非受控初始值 / Initial value for uncontrolled usage */
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  readOnly?: boolean
  disabled?: boolean
  /** 编辑区最小高度，默认 160 / Minimum editor height, defaults to 160 */
  minHeight?: number | string
  maxHeight?: number | string
  ariaLabel?: string
  class?: string
  style?: JSX.CSSProperties
  /** 适配器就绪前的占位，默认一个 Spin / Placeholder before the adapter is ready, defaults to a Spin */
  loadingFallback?: JSX.Element
  /** 挂载失败时的占位 / Placeholder when mounting fails */
  errorFallback?: JSX.Element
  /** 适配器就绪，暴露实例供业务方做高级操作 / Fired once ready, exposing the instance for advanced use */
  onReady?: (instance: RichTextAdapterInstance) => void
  onError?: (error: unknown) => void
}

/** 默认错误文案：与组件内其余文案保持一致的中英双语 / Default error copy, bilingual like the rest of the component */
const DEFAULT_ERROR = '编辑器加载失败，请重试 / Editor failed to load, please retry'

/** 数字按 px 处理，字符串原样透传 / Numbers become px, strings pass through */
const toCssSize = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/**
 * 富文本编辑器：用适配器协议接管第三方编辑器，组件只负责受控同步、只读、加载与错误态。
 * 默认适配器基于 contenteditable，不引入任何第三方依赖。
 * Rich text editor: an adapter protocol owns the third-party editor while this component
 * only handles controlled sync, read-only, loading and error states. The default adapter
 * is contenteditable-based and pulls in no third-party dependency.
 */
export function RichTextEditor(props: RichTextEditorProps) {
  const [local] = splitProps(props, [
    'adapter',
    'value',
    'defaultValue',
    'onChange',
    'placeholder',
    'readOnly',
    'disabled',
    'minHeight',
    'maxHeight',
    'ariaLabel',
    'class',
    'style',
    'loadingFallback',
    'errorFallback',
    'onReady',
    'onError',
  ])

  let bodyEl: HTMLDivElement | undefined
  let instance: RichTextAdapterInstance | undefined
  let mounted = false
  // 每次挂载自增，异步实例 resolve 时据此判断是否已过期 / Bumped per mount so late async instances can tell they are stale
  let mountToken = 0
  // 组件自身回写期间屏蔽适配器回报，避免受控回路 / Suppress adapter echoes while the component writes back itself
  let writing = false

  const [ready, setReady] = createSignal(false)
  const [failed, setFailed] = createSignal(false)
  // 非受控场景下记住最近一次值，适配器切换时用于回填
  // Remembers the latest value for uncontrolled usage, restored when the adapter changes
  const [innerValue, setInnerValue] = createSignal(local.defaultValue ?? '')

  const adapter = () => local.adapter ?? defaultContentEditableAdapter
  const currentValue = () => local.value ?? innerValue()

  // 只在真正变化时才响应，避免首次执行就重建实例 / Tracked so only real changes react, not the first run
  let currentAdapter = adapter()
  let lastReadOnly = local.readOnly === true
  let lastDisabled = local.disabled === true
  let lastPlaceholder = local.placeholder
  let lastAriaLabel = local.ariaLabel

  const handleChange = (value: string) => {
    if (writing) return
    setInnerValue(value)
    local.onChange?.(value)
  }

  /** 写入值与内部缓存；内容相同则跳过，避免光标跳动与回路 / Write value and cache, skipping identical content */
  const writeValue = (target: RichTextAdapterInstance, value: string) => {
    if (target.getValue() === value) return
    writing = true
    try {
      target.setValue(value)
    } finally {
      writing = false
    }
    setInnerValue(value)
  }

  const destroyInstance = () => {
    const previous = instance
    instance = undefined
    previous?.destroy()
  }

  const mountAdapter = () => {
    const target = bodyEl
    if (!target) return
    const token = ++mountToken
    destroyInstance()
    // 清掉上一个适配器留下的节点 / Remove nodes left behind by the previous adapter
    target.innerHTML = ''
    setReady(false)
    setFailed(false)

    const isAlive = () => mounted && token === mountToken

    const attach = (next: RichTextAdapterInstance) => {
      // 卸载或已切换适配器后才 resolve 的实例必须自行销毁，否则会泄漏 DOM 与事件
      // Instances resolved after unmount or an adapter switch destroy themselves to avoid leaks
      if (!isAlive()) {
        next.destroy()
        return
      }
      instance = next
      lastReadOnly = local.readOnly === true
      lastDisabled = local.disabled === true
      lastPlaceholder = local.placeholder
      lastAriaLabel = local.ariaLabel
      // 异步挂载期间使用方可能已改值 / The value may have changed during an async mount
      writeValue(next, currentValue())
      next.setReadOnly?.(local.readOnly === true || local.disabled === true)
      setReady(true)
      local.onReady?.(next)
    }

    const fail = (error: unknown) => {
      if (!isAlive()) return
      setFailed(true)
      local.onError?.(error)
    }

    try {
      const result = adapter().mount(target, {
        value: currentValue(),
        placeholder: local.placeholder,
        readOnly: local.readOnly,
        disabled: local.disabled,
        ariaLabel: local.ariaLabel,
        onChange: handleChange,
      })
      if (typeof (result as Promise<RichTextAdapterInstance>).then === 'function') {
        void (result as Promise<RichTextAdapterInstance>).then(attach).catch(fail)
        return
      }
      attach(result as RichTextAdapterInstance)
    } catch (error) {
      fail(error)
    }
  }

  onMount(() => {
    mounted = true
    mountAdapter()
  })

  onCleanup(() => {
    mounted = false
    // 仍在途的异步实例会在 resolve 时按 token 自行销毁 / In-flight instances destroy themselves via the token
    mountToken++
    destroyInstance()
  })

  // 受控值同步 / Controlled value sync
  createEffect(() => {
    const value = local.value
    if (value === undefined || !ready()) return
    if (instance) writeValue(instance, value)
  })

  // 只读 / 禁用切换：优先走实例方法，缺失时重建
  // Read-only and disabled toggles prefer instance methods and fall back to a rebuild
  createEffect(() => {
    const readOnly = local.readOnly === true
    const disabled = local.disabled === true
    if (!ready()) return
    if (readOnly === lastReadOnly && disabled === lastDisabled) return
    lastReadOnly = readOnly
    lastDisabled = disabled
    const current = instance
    if (!current) return
    if (current.setReadOnly) {
      current.setReadOnly(readOnly || disabled)
      return
    }
    mountAdapter()
  })

  // 占位符与无障碍名称属于挂载期参数，变化时重建最可靠
  // Placeholder and accessible name are mount-time inputs, so a rebuild is the reliable path
  createEffect(() => {
    const placeholder = local.placeholder
    const ariaLabel = local.ariaLabel
    if (!ready()) return
    if (placeholder === lastPlaceholder && ariaLabel === lastAriaLabel) return
    mountAdapter()
  })

  // 适配器替换：用当前值（受控值 ?? 最近一次内部值 ?? defaultValue）重建
  // Adapter swap: rebuild with the current value
  createEffect(() => {
    const next = adapter()
    if (next === currentAdapter) return
    currentAdapter = next
    if (mounted) mountAdapter()
  })

  const rootStyle = (): JSX.CSSProperties =>
    ({
      ...(local.style ?? {}),
      '--ew-rich-text-editor-min-height': toCssSize(local.minHeight ?? 160),
      ...(local.maxHeight === undefined
        ? {}
        : { '--ew-rich-text-editor-max-height': toCssSize(local.maxHeight) }),
    }) as JSX.CSSProperties

  return (
    <div
      class={cn(
        'ew-rich-text-editor',
        local.readOnly && 'ew-rich-text-editor--readonly',
        local.disabled && 'ew-rich-text-editor--disabled',
        failed() && 'ew-rich-text-editor--error',
        local.class,
      )}
      style={rootStyle()}
      aria-busy={!ready() && !failed()}
    >
      <div
        class="ew-rich-text-editor__body"
        ref={el => {
          bodyEl = el
        }}
      />
      {/* 覆盖层与挂载容器并列：适配器挂载时会清空自己的容器，不能把覆盖层放进去
       * The overlays sit beside the mount container, which adapters may clear on mount */}
      <Show when={failed()}>
        <div class="ew-rich-text-editor__error" role="alert">
          {local.errorFallback ?? (
            <span class="ew-rich-text-editor__error-text">{DEFAULT_ERROR}</span>
          )}
        </div>
      </Show>
      <Show when={!ready() && !failed()}>
        <div class="ew-rich-text-editor__loading">
          {local.loadingFallback ?? <Spin size="sm" />}
        </div>
      </Show>
    </div>
  )
}