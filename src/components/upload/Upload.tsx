import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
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

export interface UploadProps {
  /** 受控文件列表 / Controlled file list */
  files?: UploadFileItem[]
  defaultFiles?: UploadFileItem[]
  accept?: string
  multiple?: boolean
  disabled?: boolean
  maxCount?: number
  /** 自定义上传；不传则仅在列表回填，不发请求 / Custom upload; when omitted the list is only filled locally and no request is sent */
  customRequest?: (file: UploadFileItem) => Promise<string | void> | void
  beforeUpload?: (file: File) => boolean | Promise<boolean>
  drag?: boolean
  hint?: string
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
    'onChange',
    'onRemove',
    'class',
    'children',
  ])

  const [inner, setInner] = createSignal<UploadFileItem[]>(local.defaultFiles ?? [])
  const [over, setOver] = createSignal(false)
  let inputEl: HTMLInputElement | undefined

  const files = () => local.files ?? inner()

  const update = (next: UploadFileItem[]) => {
    setInner(next)
    local.onChange?.(next)
  }

  const patch = (uid: string, next: Partial<UploadFileItem>) =>
    update(files().map(item => (item.uid === uid ? { ...item, ...next } : item)))

  const startUpload = async (item: UploadFileItem) => {
    if (!local.customRequest) return
    patch(item.uid, { status: 'uploading', percent: 0 })
    try {
      const url = await local.customRequest(item)
      patch(item.uid, { status: 'done', percent: 100, url: isString(url) ? url : item.url })
    } catch (error) {
      patch(item.uid, {
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  const addFiles = async (list: FileList | null) => {
    if (!list || local.disabled) return
    const limit = local.maxCount ?? Number.POSITIVE_INFINITY
    const accepted: UploadFileItem[] = []
    for (const file of Array.from(list)) {
      if (files().length + accepted.length >= limit) break
      if (local.beforeUpload) {
        const ok = await local.beforeUpload(file)
        if (!ok) continue
      }
      accepted.push({
        uid: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        status: 'ready',
        percent: 0,
        raw: file,
      })
    }
    if (accepted.length === 0) return
    const next = [...files(), ...accepted]
    update(next)
    for (const item of accepted) void startUpload(item)
  }

  const remove = (uid: string) => {
    const target = files().find(item => item.uid === uid)
    update(files().filter(item => item.uid !== uid))
    if (target) local.onRemove?.(target)
  }

  const openPicker = () => {
    if (local.disabled) return
    inputEl?.click()
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    void addFiles(event.dataTransfer?.files ?? null)
  }

  return (
    <div class={cn('ew-upload', local.disabled && 'ew-upload--disabled', local.class)}>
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

      <Show when={files().length > 0}>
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
