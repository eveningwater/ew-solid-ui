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
import { createElementSize } from '../../headless/createElementSize'
import { cn } from '../../utils/cn'
import { Spin } from '../spin'
import {
  defaultCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterInstance,
} from './adapters'

export interface CodeEditorProps {
  /** 编辑器适配器，默认嵌入 ew-code-editor / Editor adapter; defaults to embedding ew-code-editor */
  adapter?: CodeEditorAdapter
  /** 受控值 / Controlled value */
  value?: string
  /** 非受控初始值 / Initial value for uncontrolled usage */
  defaultValue?: string
  onChange?: (value: string) => void
  /** 语言标识，默认 plaintext / Language identifier, defaults to plaintext */
  language?: string
  /** 主题，默认 light / Theme, defaults to light */
  theme?: string
  readOnly?: boolean
  disabled?: boolean
  /** 编辑区最小高度，默认 200 / Minimum editor height, defaults to 200 */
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
  onReady?: (instance: CodeEditorAdapterInstance) => void
  onError?: (error: unknown) => void
}

/** 默认错误文案：与组件内其余文案保持一致的中英双语 / Default error copy, bilingual like the rest of the component */
const DEFAULT_ERROR = '编辑器加载失败，请重试 / Editor failed to load, please retry'

/** 数字按 px 处理，字符串原样透传 / Numbers become px, strings pass through */
const toCssSize = (value: number | string) => (isNumber(value) ? `${value}px` : value)

/**
 * 代码编辑器：用适配器协议接管第三方编辑器，组件负责受控同步、
 * 语言 / 主题切换、容器尺寸驱动的重新布局、加载与错误态。
 * 默认适配器通过 iframe 嵌入 ew-code-editor。
 * Code editor: an adapter protocol owns third-party editors while this component
 * handles controlled sync, language/theme switching, container-driven layout, loading
 * and error states. The default adapter embeds ew-code-editor through an iframe.
 */
export function CodeEditor(props: CodeEditorProps) {
  const [local] = splitProps(props, [
    'adapter',
    'value',
    'defaultValue',
    'onChange',
    'language',
    'theme',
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
  let instance: CodeEditorAdapterInstance | undefined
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

  const adapter = () => local.adapter ?? defaultCodeEditorAdapter
  const currentValue = () => local.value ?? innerValue()

  // 容器的尺寸变化交给适配器自行 layout，Monaco 因此不需要开 automaticLayout
  // Container resizes are pushed to the adapter's layout, so Monaco needs no automaticLayout
  const size = createElementSize(() => bodyEl, { dpr: false })

  // 只在真正变化时才响应，避免首次执行就重建实例 / Tracked so only real changes react, not the first run
  let currentAdapter = adapter()
  let lastReadOnly = local.readOnly === true
  let lastDisabled = local.disabled === true
  let lastLanguage = local.language ?? 'plaintext'
  let lastTheme = local.theme ?? 'light'

  const handleChange = (value: string) => {
    if (writing) return
    setInnerValue(value)
    local.onChange?.(value)
  }

  /** 写入值与内部缓存；内容相同则跳过，避免光标跳动与回路 / Write value and cache, skipping identical content */
  const writeValue = (target: CodeEditorAdapterInstance, value: string) => {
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

    const attach = (next: CodeEditorAdapterInstance) => {
      // 卸载或已切换适配器后才 resolve 的实例必须自行销毁，否则会泄漏 DOM 与事件
      // Instances resolved after unmount or an adapter switch destroy themselves to avoid leaks
      if (!isAlive()) {
        next.destroy()
        return
      }
      instance = next
      lastReadOnly = local.readOnly === true
      lastDisabled = local.disabled === true
      lastLanguage = local.language ?? 'plaintext'
      lastTheme = local.theme ?? 'light'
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
        language: local.language ?? 'plaintext',
        theme: local.theme ?? 'light',
        readOnly: local.readOnly,
        disabled: local.disabled,
        ariaLabel: local.ariaLabel,
        onChange: handleChange,
      })
      if (typeof (result as Promise<CodeEditorAdapterInstance>).then === 'function') {
        void (result as Promise<CodeEditorAdapterInstance>).then(attach).catch(fail)
        return
      }
      attach(result as CodeEditorAdapterInstance)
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

  // 语言 / 主题切换：优先走实例方法，方法缺失时重建
  // Language and theme switches prefer instance methods and fall back to a rebuild
  createEffect(() => {
    const language = local.language ?? 'plaintext'
    const theme = local.theme ?? 'light'
    if (!ready()) return
    const languageChanged = language !== lastLanguage
    const themeChanged = theme !== lastTheme
    if (!languageChanged && !themeChanged) return
    const current = instance
    if (!current) return
    lastLanguage = language
    lastTheme = theme
    if ((languageChanged && !current.setLanguage) || (themeChanged && !current.setTheme)) {
      mountAdapter()
      return
    }
    if (languageChanged) current.setLanguage?.(language)
    if (themeChanged) current.setTheme?.(theme)
  })

  // 容器尺寸变化后让适配器重新布局 / Ask the adapter to re-layout after the container resizes
  createEffect(() => {
    size.width()
    size.height()
    if (!ready()) return
    instance?.layout?.()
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
      '--ew-code-editor-min-height': toCssSize(local.minHeight ?? 200),
      ...(local.maxHeight === undefined
        ? {}
        : { '--ew-code-editor-max-height': toCssSize(local.maxHeight) }),
    }) as JSX.CSSProperties

  return (
    <div
      class={cn(
        'ew-code-editor',
        local.readOnly && 'ew-code-editor--readonly',
        local.disabled && 'ew-code-editor--disabled',
        failed() && 'ew-code-editor--error',
        local.class,
      )}
      style={rootStyle()}
      aria-busy={!ready() && !failed()}
    >
      <div
        class="ew-code-editor__body"
        ref={el => {
          bodyEl = el
        }}
      />
      {/* 覆盖层与挂载容器并列：适配器挂载时会清空自己的容器，不能把覆盖层放进去
       * The overlays sit beside the mount container, which adapters may clear on mount */}
      <Show when={failed()}>
        <div class="ew-code-editor__error" role="alert">
          {local.errorFallback ?? <span class="ew-code-editor__error-text">{DEFAULT_ERROR}</span>}
        </div>
      </Show>
      <Show when={!ready() && !failed()}>
        <div class="ew-code-editor__loading">{local.loadingFallback ?? <Spin size="sm" />}</div>
      </Show>
    </div>
  )
}