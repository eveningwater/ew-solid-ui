import { off, on } from '@ew-color-picker/utils'

/** 富文本适配器挂载上下文：组件把受控状态与回调一次性交给适配器 / Mount context handed to the adapter once */
export interface RichTextAdapterContext {
  value: string
  placeholder?: string
  readOnly?: boolean
  disabled?: boolean
  ariaLabel?: string
  onChange: (value: string) => void
}

/** 适配器实例：组件通过它在运行时同步受控值、可编辑状态 / Instance used by the component to sync value and editability at runtime */
export interface RichTextAdapterInstance {
  getValue(): string
  setValue(value: string): void
  focus?(): void
  blur?(): void
  setReadOnly?(readOnly: boolean): void
  destroy(): void
  /** 底层编辑器对象，便于业务方做高级定制 / Underlying editor object for advanced customization */
  raw?: unknown
}

/**
 * 富文本适配器：把编辑器实例的生命周期收敛成 mount 一次，
 * 组件不感知具体编辑器，只调用统一接口。
 * Rich text adapter: the whole editor lifecycle collapses into a single mount call,
 * so the component never depends on a concrete editor.
 */
export interface RichTextAdapter {
  name: string
  mount(
    container: HTMLElement,
    context: RichTextAdapterContext,
  ): RichTextAdapterInstance | Promise<RichTextAdapterInstance>
}

/**
 * 基于 contenteditable 的兜底适配器：无第三方依赖，同步挂载。
 * Fallback adapter built on contenteditable: no third-party dependency, mounts synchronously.
 */
export function createContentEditableAdapter(): RichTextAdapter {
  return {
    name: 'contenteditable',
    mount(container, context) {
      const el = document.createElement('div')
      el.className = 'ew-rich-text-editor__content'
      el.setAttribute('role', 'textbox')
      el.setAttribute('aria-multiline', 'true')
      el.tabIndex = 0
      if (context.placeholder !== undefined) el.dataset.placeholder = context.placeholder
      if (context.ariaLabel) el.setAttribute('aria-label', context.ariaLabel)
      el.innerHTML = context.value

      // 只读与禁用都通过 contenteditable=false 落地，浏览器原生阻止输入
      // Both readOnly and disabled land on contenteditable=false, which blocks input natively
      let readOnly = context.readOnly === true
      const disabled = context.disabled === true
      const syncEditable = () => {
        const locked = readOnly || disabled
        el.setAttribute('contenteditable', locked ? 'false' : 'true')
        if (locked) el.setAttribute('aria-readonly', 'true')
        else el.removeAttribute('aria-readonly')
      }
      syncEditable()
      if (disabled) el.setAttribute('aria-disabled', 'true')

      const handleInput = () => context.onChange(el.innerHTML)
      on(el, 'input', handleInput)
      container.appendChild(el)

      return {
        getValue: () => el.innerHTML,
        setValue(value) {
          // 只有内容不同才写入，避免光标跳动与 onChange 回路
          // Only write when the content differs, so the caret stays put and no change loops back
          if (el.innerHTML !== value) el.innerHTML = value
        },
        focus() {
          el.focus()
        },
        blur() {
          el.blur()
        },
        setReadOnly(next) {
          readOnly = next
          syncEditable()
        },
        destroy() {
          off(el, 'input', handleInput)
          el.remove()
        },
        raw: el,
      }
    },
  }
}

/** 默认兜底适配器实例 / The default fallback adapter instance */
export const defaultContentEditableAdapter: RichTextAdapter = createContentEditableAdapter()

/** wangEditor 等编辑器实例的最小接口 / Minimal surface of a wangEditor-like instance */
export interface WangEditorLike {
  getHtml(): string
  setHtml(html: string): void
  destroy(): void
  on?(event: 'change', handler: () => void): void
  enable?(): void
  disable?(): void
  focus?(): void
}

/** 工具栏实例的最小接口 / Minimal surface of a toolbar instance */
export interface WangEditorToolbarLike {
  destroy(): void
}

/** wangEditor 模块的最小接口，由使用方传入 @wangeditor/editor / Minimal module surface passed in by the caller */
export interface WangEditorModuleLike {
  createEditor(options: {
    selector: string | HTMLElement
    html?: string
    placeholder?: string
  }): WangEditorLike
  createToolbar(options: {
    editor: WangEditorLike
    selector: string | HTMLElement
  }): WangEditorToolbarLike
}

export interface WangEditorAdapterOptions {
  /** 是否创建工具栏，默认 true / Whether to create the toolbar, defaults to true */
  toolbar?: boolean
  placeholder?: string
}

/**
 * wangEditor 适配器：不直接依赖 @wangeditor/editor，模块由使用方传入，
 * 未安装该依赖的项目也不会被牵连。
 * wangEditor adapter: @wangeditor/editor is injected by the caller, so projects
 * without the dependency are never affected.
 */
export function createWangEditorAdapter(
  module: WangEditorModuleLike,
  options: WangEditorAdapterOptions = {},
): RichTextAdapter {
  return {
    name: 'wangeditor',
    mount(container, context) {
      // 工具栏与编辑区各自独立容器，wangEditor 只接管自己那一块
      // Toolbar and editable area get separate containers so wangEditor owns only its own node
      const toolbarEl = document.createElement('div')
      toolbarEl.className = 'ew-rich-text-editor__toolbar'
      const editorEl = document.createElement('div')
      editorEl.className = 'ew-rich-text-editor__editor'
      container.append(toolbarEl, editorEl)

      const editor = module.createEditor({
        selector: editorEl,
        html: context.value,
        placeholder: context.placeholder ?? options.placeholder,
      })
      const toolbar =
        options.toolbar !== false && module.createToolbar
          ? module.createToolbar({ editor, selector: toolbarEl })
          : undefined

      if (context.readOnly) editor.disable?.()
      editor.on?.('change', () => context.onChange(editor.getHtml()))

      return {
        getValue: () => editor.getHtml(),
        setValue(value) {
          // 值相同不写回，避免 wangEditor 重新渲染并丢失选区
          // Skip identical writes so wangEditor does not re-render and drop the selection
          if (editor.getHtml() !== value) editor.setHtml(value)
        },
        focus() {
          editor.focus?.()
        },
        setReadOnly(readOnly) {
          if (readOnly) editor.disable?.()
          else editor.enable?.()
        },
        destroy() {
          toolbar?.destroy()
          editor.destroy()
          toolbarEl.remove()
          editorEl.remove()
        },
        raw: editor,
      }
    },
  }
}