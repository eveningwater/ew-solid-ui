import { off, on } from '@ew-color-picker/utils'

/** 代码编辑器挂载上下文：组件把受控状态与回调一次性交给适配器 / Mount context handed to the adapter once */
export interface CodeEditorAdapterContext {
  value: string
  language?: string
  theme?: string
  readOnly?: boolean
  disabled?: boolean
  ariaLabel?: string
  onChange: (value: string) => void
}

/** 适配器实例：组件通过它在运行时同步值、语言、主题、只读态 / Instance used to sync value, language, theme and read-only at runtime */
export interface CodeEditorAdapterInstance {
  getValue(): string
  setValue(value: string): void
  focus?(): void
  setLanguage?(language: string): void
  setTheme?(theme: string): void
  setReadOnly?(readOnly: boolean): void
  /** 容器尺寸变化后重新布局 / Re-layout after the container size changes */
  layout?(): void
  destroy(): void
  /** 底层编辑器对象，便于业务方做高级定制 / Underlying editor object for advanced customization */
  raw?: unknown
}

/**
 * 代码编辑器适配器：把编辑器实例的生命周期收敛成 mount 一次，
 * 组件不感知具体编辑器，只调用统一接口。
 * Code editor adapter: the whole editor lifecycle collapses into a single mount call,
 * so the component never depends on a concrete editor.
 */
export interface CodeEditorAdapter {
  name: string
  mount(
    container: HTMLElement,
    context: CodeEditorAdapterContext,
  ): CodeEditorAdapterInstance | Promise<CodeEditorAdapterInstance>
}

/** Monaco 编辑器实例的最小接口 / Minimal surface of a Monaco editor instance */
export interface MonacoEditorLike {
  getValue(): string
  setValue(value: string): void
  onDidChangeModelContent?(listener: () => void): { dispose(): void } | void
  updateOptions?(options: Record<string, unknown>): void
  focus?(): void
  layout?(): void
  dispose(): void
  getModel?(): unknown
}

/** monaco 命名空间的最小接口，由使用方传入 monaco-editor / Minimal monaco namespace passed in by the caller */
export interface MonacoLike {
  editor: {
    create(container: HTMLElement, options: Record<string, unknown>): MonacoEditorLike
    setModelLanguage?(model: unknown, language: string): void
    setTheme?(theme: string): void
  }
}

export interface MonacoAdapterOptions {
  language?: string
  theme?: string
  /** 是否显示缩略图，默认 false / Whether the minimap is shown, defaults to false */
  minimap?: boolean
  wordWrap?: 'on' | 'off'
}

/**
 * Monaco 适配器：不直接依赖 monaco-editor，命名空间由使用方传入。
 * automaticLayout 关掉，改由组件监听容器尺寸后调用 layout()，避免 Monaco 内部轮询。
 * Monaco adapter: monaco-editor is injected by the caller. automaticLayout is off and
 * the component calls layout() after observing the container, avoiding internal polling.
 */
export function createMonacoAdapter(
  monaco: MonacoLike,
  options: MonacoAdapterOptions = {},
): CodeEditorAdapter {
  return {
    name: 'monaco',
    mount(container, context) {
      const editor = monaco.editor.create(container, {
        value: context.value,
        language: context.language ?? options.language ?? 'plaintext',
        theme: context.theme ?? options.theme ?? 'light',
        readOnly: context.readOnly === true,
        minimap: { enabled: options.minimap === true },
        automaticLayout: false,
        wordWrap: options.wordWrap ?? 'off',
        ariaLabel: context.ariaLabel,
      })

      const subscription = editor.onDidChangeModelContent?.(() =>
        context.onChange(editor.getValue()),
      )

      return {
        getValue: () => editor.getValue(),
        setValue(value) {
          // 值相同不写回，避免 Monaco 重置撤销栈
          // Skip identical writes so Monaco keeps its undo stack
          if (editor.getValue() !== value) editor.setValue(value)
        },
        focus() {
          editor.focus?.()
        },
        layout() {
          editor.layout?.()
        },
        setLanguage(language) {
          // 优先走模型语言，没有该能力时退回 options 兜底
          // Prefer the model language and fall back to options when unavailable
          monaco.editor.setModelLanguage?.(editor.getModel?.(), language)
          editor.updateOptions?.({ language })
        },
        setTheme(theme) {
          monaco.editor.setTheme?.(theme)
        },
        setReadOnly(readOnly) {
          editor.updateOptions?.({ readOnly })
        },
        destroy() {
          if (subscription && typeof subscription.dispose === 'function') subscription.dispose()
          editor.dispose()
        },
        raw: editor,
      }
    },
  }
}

/** ew-code-editor 三个编辑区的代码 / Code of the three panes inside ew-code-editor */
export interface EwCodeEditorFiles {
  html: string
  css: string
  js: string
}

/** ew-code-editor 适配器选项 / Options for the ew-code-editor adapter */
export interface EwCodeEditorAdapterOptions {
  /** 编辑器地址，默认线上地址 / Editor URL, defaults to the hosted one */
  url?: string
  /** 单值映射到哪个编辑区，默认按 language 推断 / Which pane receives the single value, inferred from language by default */
  target?: 'html' | 'css' | 'js'
  /** postMessage 的 targetOrigin，默认 '*' / targetOrigin for postMessage, defaults to '*' */
  origin?: string
  /** iframe 标题，用于无障碍 / iframe title for accessibility */
  title?: string
  /** 让编辑器切换到指定框架（如 solid-ts） / Switch the editor to a framework such as solid-ts */
  framework?: string
}

/** ew-code-editor 的默认线上地址 / Default hosted URL of ew-code-editor */
export const EW_CODE_EDITOR_URL = 'https://ew-code-editor.eveningwater.com'

const appendEmbedParam = (url: string) =>
  `${url}${url.includes('?') ? '&' : '?'}embed=true`

/**
 * ew-code-editor 适配器：通过 iframe 嵌入，并用 postMessage 双向同步。
 * 子应用需支持 ready / ew-code-editor:change / ew-code-editor:get 协议。
 * ew-code-editor adapter: embeds the editor in an iframe and syncs both ways over
 * postMessage; the child app must support the ready / change / get protocol.
 */
export function createEwCodeEditorAdapter(
  options: EwCodeEditorAdapterOptions = {},
): CodeEditorAdapter {
  return {
    name: 'ew-code-editor',
    mount(container, context) {
      const target =
        options.target ??
        (context.language === 'html' ? 'html' : context.language === 'css' ? 'css' : 'js')
      const iframe = document.createElement('iframe')
      iframe.className = 'ew-code-editor__iframe'
      iframe.title = options.title ?? context.ariaLabel ?? 'Code editor'
      iframe.src = appendEmbedParam(options.url ?? EW_CODE_EDITOR_URL)
      iframe.setAttribute('allow', 'clipboard-read; clipboard-write')

      let ready = false
      let value = context.value
      let readOnly = context.readOnly === true
      const post = (payload: unknown) =>
        iframe.contentWindow?.postMessage(payload, options.origin ?? '*')

      const postReadOnly = () =>
        post({ type: 'ew-code-editor:readonly', value: readOnly })

      const sendValue = (next: string) => {
        const payload: Record<string, string>[] = []
        if (options.framework) payload.push({ type: 'framework', content: options.framework })
        payload.push({ type: target, content: next })
        post(payload)
      }

      const handleMessage = (event: MessageEvent) => {
        // 只接受当前 iframe 的消息；测试环境可能没有 source
        // Only accept messages from this iframe; the source can be missing in tests
        if (event.source && event.source !== iframe.contentWindow) return
        const data = event.data as
          | { type?: string; files?: Partial<EwCodeEditorFiles> }
          | undefined
        if (!data || typeof data !== 'object') return
        if (data.type === 'ready') {
          ready = true
          sendValue(value)
          if (readOnly) postReadOnly()
          return
        }
        if (data.type === 'ew-code-editor:change' && data.files) {
          const next = String(data.files[target] ?? '')
          if (next === value) return
          value = next
          context.onChange(next)
          return
        }
        if (data.type === 'ew-code-editor:value' && data.files) {
          value = String(data.files[target] ?? '')
        }
      }

      on(window, 'message', handleMessage as EventListener)
      container.appendChild(iframe)

      return {
        getValue: () => value,
        setValue(next) {
          // ready 前只记录，握手完成后统一发送 / Record before ready and flush after the handshake
          if (next === value) return
          value = next
          if (ready) sendValue(next)
        },
        focus() {
          iframe.focus()
        },
        setReadOnly(next) {
          if (next === readOnly) return
          readOnly = next
          if (ready) postReadOnly()
        },
        destroy() {
          off(window, 'message', handleMessage as EventListener)
          iframe.remove()
        },
        raw: iframe,
      }
    },
  }
}

/** 默认适配器：直接嵌入 ew-code-editor / Default adapter that embeds ew-code-editor */
export const defaultCodeEditorAdapter: CodeEditorAdapter = createEwCodeEditorAdapter()