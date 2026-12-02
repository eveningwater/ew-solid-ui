import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { EWImage } from '../image'
import { useLocale } from '../../locale'
import { useDismiss } from '../../headless/useDismiss'
import { cn } from '../../utils/cn'
import {
  createPosterCanvas,
  downloadPoster,
  posterFileName,
  type SharePosterOptions,
} from './poster'

/** 预览浮层底部操作区拿到的能力 / Capabilities exposed to the preview dialog's action area */
export interface SharePosterActions {
  /** 下载当前海报 / Download the current poster */
  download: () => void
  /** 关闭预览浮层 / Close the preview dialog */
  close: () => void
  /** 已生成的海报画布 / The generated poster canvas */
  canvas?: HTMLCanvasElement
}

/** 自定义预览浮层的渲染上下文 / Render context for a custom preview dialog */
export interface SharePosterDialogContext {
  /** 预览图（data URL） / Preview image as a data URL */
  preview: string
  /** 已生成的海报画布 / The generated poster canvas */
  canvas?: HTMLCanvasElement
  /** 下载当前海报 / Download the current poster */
  download: () => void
  /** 关闭浮层 / Close the dialog */
  close: () => void
  /** 默认浮层标题文案，可直接复用 / Default dialog title text, ready to reuse */
  title: string
  /** 海报标题（即 title 属性） / Poster title (the title prop) */
  posterTitle: string
}

export interface SharePosterProps extends SharePosterOptions {
  /** 自定义触发器（拿到 generate 自行决定交互），默认渲染「生成分享海报」按钮 / Custom trigger that receives generate; defaults to a "generate poster" button */
  trigger?: (generate: () => void) => JSX.Element
  /** 自定义预览浮层底部操作区，默认「下载图片 + 关闭」 / Custom dialog action area; defaults to download + close */
  actions?: (actions: SharePosterActions) => JSX.Element
  /** 完全替换浮层内容（标题、预览与底部），遮罩与 Esc 关闭仍由组件处理 / Replace the whole dialog body; overlay and Esc dismissal stay with the component */
  dialog?: (context: SharePosterDialogContext) => JSX.Element
  /** 下载文件名，默认由标题与品牌生成 / Download filename; derived from title and brand by default */
  filename?: string
  class?: string
  onGenerated?: (canvas: HTMLCanvasElement) => void
  onError?: (error: unknown) => void
}

/** 分享海报：点击生成画布，在浮层里预览并下载 / Share poster: generate a canvas on click, preview it in a dialog and download */
export function SharePoster(props: SharePosterProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'description',
    'tags',
    'meta',
    'brand',
    'brandMark',
    'footer',
    'copyright',
    'url',
    'width',
    'height',
    'colors',
    'fontFamily',
    'labels',
    'trigger',
    'actions',
    'dialog',
    'filename',
    'class',
    'onGenerated',
    'onError',
  ])

  const [busy, setBusy] = createSignal(false)
  const [open, setOpen] = createSignal(false)
  const [failed, setFailed] = createSignal(false)
  const [preview, setPreview] = createSignal('')
  let canvasEl: HTMLCanvasElement | undefined

  const close = () => setOpen(false)

  const { setRootRef } = useDismiss({ enabled: open, onDismiss: close })

  const generate = async () => {
    if (busy()) return
    setBusy(true)
    setFailed(false)
    try {
      const canvas = await createPosterCanvas({
        title: local.title,
        subtitle: local.subtitle,
        description: local.description,
        tags: local.tags,
        meta: local.meta,
        brand: local.brand,
        brandMark: local.brandMark,
        footer: local.footer,
        copyright: local.copyright,
        url: local.url,
        width: local.width,
        height: local.height,
        colors: local.colors,
        fontFamily: local.fontFamily,
        labels: {
          scan: local.labels?.scan ?? t.sharePoster.scan,
          scanHint: local.labels?.scanHint ?? t.sharePoster.scanHint,
        },
      })
      canvasEl = canvas
      setPreview(canvas.toDataURL('image/png'))
      setOpen(true)
      local.onGenerated?.(canvas)
    } catch (error) {
      setFailed(true)
      local.onError?.(error)
    } finally {
      setBusy(false)
    }
  }

  const download = () => {
    if (!canvasEl) return
    downloadPoster(canvasEl, local.filename ?? posterFileName(local.title, local.brand))
  }

  return (
    <div class={cn('ew-share-poster', local.class)}>
      {local.trigger ? (
        local.trigger(generate)
      ) : (
        <Button variant="primary" disabled={busy()} onClick={generate}>
          <Icon name={busy() ? 'loading' : 'image'} size="sm" spin={busy()} />
          {busy() ? t.sharePoster.generating : t.sharePoster.trigger}
        </Button>
      )}

      <Show when={failed()}>
        <span class="ew-share-poster__error" role="alert">
          {t.sharePoster.failed}
        </span>
      </Show>

      <Show when={open()}>
        <div class="ew-share-poster__overlay">
          {local.dialog ? (
            <div class="ew-share-poster__dialog-host" ref={el => setRootRef(el)}>
              {local.dialog({
                preview: preview(),
                canvas: canvasEl,
                download,
                close,
                title: t.sharePoster.title,
                posterTitle: local.title,
              })}
            </div>
          ) : (
            <div
              class="ew-share-poster__dialog"
              role="dialog"
              aria-modal="true"
              aria-label={t.sharePoster.title}
              ref={el => setRootRef(el)}
            >
              <div class="ew-share-poster__head">
                <span class="ew-share-poster__title">{t.sharePoster.title}</span>
                <Button variant="text" size="sm" aria-label={t.sharePoster.close} onClick={close}>
                  <Icon name="close" size="sm" />
                </Button>
              </div>
              <div class="ew-share-poster__preview">
                <EWImage plain src={preview()} alt={t.sharePoster.preview} lazy={false} />
              </div>
              <div class="ew-share-poster__actions">
                {local.actions ? (
                  local.actions({ download, close, canvas: canvasEl })
                ) : (
                  <>
                    <Button variant="primary" onClick={download}>
                      <Icon name="download" size="sm" />
                      {t.sharePoster.download}
                    </Button>
                    <Button onClick={close}>{t.sharePoster.close}</Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </Show>
    </div>
  )
}
