import { For, Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { Progress } from '../progress'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type UploadStatus = 'ready' | 'uploading' | 'done' | 'error'

export interface UploadFileItem {
  uid: string
  name: string
  status?: UploadStatus
  percent?: number
  url?: string
  error?: string
  raw?: File
}

/** customRequest 的第二个参数：进度回调与取消信号 / Second argument of customRequest: progress callback and abort signal */
export interface UploadRequestContext {
  /** 上报 0-100 的进度，同步到列表项的 percent / Report progress 0-100, synced to the item percent */
  onProgress: (percent: number) => void
  /** 移除文件或组件卸载时中止 / Aborted when the file is removed or the component unmounts */
  signal: AbortSignal
}

/** 传给 ref 的命令式 API / Imperative API passed to ref */
export interface UploadRef {
  /** 打开系统文件选择框 / Open the system file picker */
  open: () => void
}

export interface UploadProps {
  /** 受控文件列表 / Controlled file list */
  files?: UploadFileItem[]
  defaultFiles?: UploadFileItem[]
  accept?: string
  multiple?: boolean
  disabled?: boolean
  maxCount?: number
  /** 自定义上传；不传则仅在列表回填，不发请求 / Custom upload; when omitted the list is only filled locally and no request is sent */
  customRequest?: (file: UploadFileItem, ctx: UploadRequestContext) => Promise<string | void> | void
  beforeUpload?: (file: File) => boolean | Promise<boolean>
  drag?: boolean
  hint?: string
  /** 是否渲染内置文件列表，默认 true / Whether to render the built-in list, defaults to true */
  showFileList?: boolean
  /** 自定义触发区内容，点击后打开文件选择框 / Custom trigger content; clicking it opens the file picker */
  trigger?: JSX.Element
  /** 只借用选择 / 校验 / 上传逻辑，不渲染触发区与列表 / Only borrow the pick / validate / upload logic; renders neither trigger nor list */
  headless?: boolean
  /** 命令式入口，headless 时用 open() 触发选择 / Imperative entry; call open() to pick files in headless mode */
  ref?: (api: UploadRef) => void
  onChange?: (files: UploadFileItem[]) => void
  onRemove?: (file: UploadFileItem) => void
  class?: string
  children?: JSX.Element
}

const STATUS_TEXT: Record<UploadStatus, string> = {
  ready: '待上传',
  uploading: '上传中',
  done: '已完成',
  error: '上传失败',
}

/** 上传：隐藏 file input + 拖拽区 + 文件列表（进度走 Progress） / Upload: a hidden file input, a drag area and a file list (progress rendered by Progress) */
export function Upload(props: UploadProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'files',
    'defaultFiles',
    'accept',
    'multiple',
    'disabled',
    'maxCount',
    'customRequest',
    'beforeUpload',
    'drag',
    'hint',
    'showFileList',
    'trigger',
    'headless',
    'ref',
    'onChange',
    'onRemove',
    'class',
    'children',
  ])

  const [inner, setInner] = createSignal<UploadFileItem[]>(local.defaultFiles ?? [])
  const [over, setOver] = createSignal(false)
  const controllers = new Map<string, AbortController>()
  // 卸载后异步校验 / 请求都不应再回写列表 / After unmount, pending validation or requests must not write the list back
  let destroyed = false
  let inputEl: HTMLInputElement | undefined

  const files = () => local.files ?? inner()

  const update = (next: UploadFileItem[]) => {
    setInner(next)
    local.onChange?.(next)
  }

  const patch = (uid: string, next: Partial<UploadFileItem>) =>
    update(files().map(item => (item.uid === uid ? { ...item, ...next } : item)))

  const clampPercent = (percent: number) =>
    Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0

  const startUpload = async (item: UploadFileItem) => {
    if (destroyed || !local.customRequest) return
    const controller = new AbortController()
    controllers.set(item.uid, controller)
    patch(item.uid, { status: 'uploading', percent: 0 })
    // onChange 可能同步卸载组件，此时不再把文件交给适配器，并把条目退回待上传
    // onChange may unmount the component synchronously; stop before handing the file to the adapter and move the item back to ready
    if (destroyed) {
      controllers.delete(item.uid)
      patch(item.uid, { status: 'ready', percent: 0 })
      return
    }
    try {
      const url = await local.customRequest(item, {
        signal: controller.signal,
        onProgress: percent => {
          // 已取消或已终结的请求不再回写进度 / A cancelled or settled request stops writing progress
          if (controller.signal.aborted || controllers.get(item.uid) !== controller) return
          patch(item.uid, { percent: clampPercent(percent) })
        },
      })
      // 取消后无论请求是否 reject 都收敛回待上传 / After a cancel, settle back to ready whether the request rejects or resolves
      if (controller.signal.aborted) {
        patch(item.uid, { status: 'ready', percent: 0 })
        return
      }
      patch(item.uid, { status: 'done', percent: 100, url: isString(url) ? url : item.url })
    } catch (error) {
      // 取消后收敛回待上传，避免留下半截上传态 / After an abort, settle back to ready instead of a half-uploaded state
      if (controller.signal.aborted) {
        patch(item.uid, { status: 'ready', percent: 0 })
        return
      }
      patch(item.uid, {
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      })
    } finally {
      controllers.delete(item.uid)
    }
  }

  const addFiles = async (list: FileList | null) => {
    if (!list || local.disabled) return
    const limit = local.maxCount ?? Number.POSITIVE_INFINITY
    const accepted: UploadFileItem[] = []
    for (const file of Array.from(list)) {
      if (destroyed) return
      if (files().length + accepted.length >= limit) break
      if (local.beforeUpload) {
        const ok = await local.beforeUpload(file)
        // 等待校验期间可能已卸载 / The component may unmount while validation is pending
        if (destroyed || !ok) continue
      }
      accepted.push({
        uid: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        status: 'ready',
        percent: 0,
        raw: file,
      })
    }
    if (destroyed || accepted.length === 0) return
    const next = [...files(), ...accepted]
    update(next)
    for (const item of accepted) {
      // 上一项的 onChange 可能已经卸载组件 / The previous onChange call may have unmounted the component
      if (destroyed) return
      void startUpload(item)
    }
  }

  const remove = (uid: string) => {
    const target = files().find(item => item.uid === uid)
    // 移除进行中的上传时中止请求 / Abort an in-flight request when its file is removed
    controllers.get(uid)?.abort()
    controllers.delete(uid)
    update(files().filter(item => item.uid !== uid))
    if (target) local.onRemove?.(target)
  }

  const openPicker = () => {
    if (local.disabled) return
    inputEl?.click()
  }

  onMount(() => local.ref?.({ open: openPicker }))

  onCleanup(() => {
    destroyed = true
    controllers.forEach(controller => controller.abort())
    controllers.clear()
  })

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    void addFiles(event.dataTransfer?.files ?? null)
  }

  return (
    <div
      class={cn(
        'ew-upload',
        local.disabled && 'ew-upload--disabled',
        local.headless && 'ew-upload--headless',
        local.class,
      )}
    >
      <Show when={!local.headless}>
        <Show
          when={local.trigger}
          fallback={
            <Show
              when={local.drag}
              fallback={
                <div class="ew-upload__trigger">
                  <Button onClick={openPicker} disabled={local.disabled} variant="ghost">
                    <Icon name="upload" size="sm" />
                    {local.children ?? t.upload.text}
                  </Button>
                </div>
              }
            >
              <div
                class="ew-upload__dragger"
                classList={{ 'ew-upload__dragger--over': over() }}
                onClick={openPicker}
                onDragOver={event => {
                  event.preventDefault()
                  setOver(true)
                }}
                onDragLeave={() => setOver(false)}
                onDrop={onDrop}
              >
                <Icon name="upload" size="lg" />
                <div class="ew-upload__drag-text">{local.children ?? t.upload.dragText}</div>
                <div class="ew-upload__hint">{local.hint ?? t.upload.hint}</div>
              </div>
            </Show>
          }
        >
          <Show
            when={isString(local.trigger)}
            fallback={
              <div class="ew-upload__trigger" onClick={openPicker}>
                {local.trigger}
              </div>
            }
          >
            {/* 纯文本触发区套一层 Button，保证可聚焦、可回车 / 空格触发 / A plain-text trigger is wrapped in Button so it is focusable and keyboard operable */}
            <div class="ew-upload__trigger">
              <Button variant="ghost" disabled={local.disabled} onClick={openPicker}>
                {local.trigger}
              </Button>
            </div>
          </Show>
        </Show>
      </Show>

      <input
        ref={el => {
          inputEl = el
        }}
        type="file"
        class="ew-upload__input"
        accept={local.accept}
        multiple={local.multiple}
        disabled={local.disabled}
        // 隐藏的 file input 由外层按钮/拖拽区触发，需要可访问名称，否则读屏只读出无标签文件控件
        // The hidden file input is triggered by the outer button / drop area, so it needs an accessible name
        aria-label={isString(local.children) ? String(local.children) : t.upload.text}
        onChange={event => {
          void addFiles(event.currentTarget.files)
          event.currentTarget.value = ''
        }}
      />

      <Show when={!local.headless && local.showFileList !== false && files().length > 0}>
        <ul class="ew-upload__list">
          <For each={files()}>
            {item => (
              <li class="ew-upload__item" classList={{ [`ew-upload__item--${item.status}`]: !!item.status }}>
                <div class="ew-upload__item-main">
                  <span class="ew-upload__name">{item.name}</span>
                  <span class="ew-upload__status">
                    {item.error ?? STATUS_TEXT[item.status ?? 'ready']}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    class="ew-upload__remove"
                    aria-label={t.upload.remove}
                    onClick={() => remove(item.uid)}
                  >
                    <Icon name="close" size="xs" />
                  </Button>
                </div>
                <Show when={item.status === 'uploading'}>
                  <Progress percent={item.percent ?? 0} size="sm" />
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  )
}
