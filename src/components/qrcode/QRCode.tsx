import { Show, createEffect, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface QRCodeProps {
  /** 二维码内容 */
  value: string
  /** 尺寸（px），默认 160 */
  size?: number
  /** 纠错级别，默认 M */
  level?: 'L' | 'M' | 'Q' | 'H'
  /** 前景色，默认 #000000 */
  color?: string
  /** 背景色，默认 #ffffff */
  bgColor?: string
  /** 静区宽度，默认 2 */
  margin?: number
  /** 生成失败时的降级内容 */
  fallback?: JSX.Element
  class?: string
}

type Status = 'loading' | 'ready' | 'error'

/**
 * 二维码：qrcode 按需动态加载（只在首次渲染时进入分包），
 * 生成期间展示占位块，失败时渲染 fallback。
 */
export function QRCode(props: QRCodeProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'size',
    'level',
    'color',
    'bgColor',
    'margin',
    'fallback',
    'class',
  ])
  const [src, setSrc] = createSignal('')
  const [status, setStatus] = createSignal<Status>('loading')

  createEffect(() => {
    const value = local.value
    const size = local.size ?? 160
    const level = local.level ?? 'M'
    const margin = local.margin ?? 2
    const dark = local.color ?? '#000000'
    const light = local.bgColor ?? '#ffffff'
    if (!value) {
      setStatus('error')
      return
    }

    let cancelled = false
    setStatus('loading')
    import('qrcode')
      .then(async mod => {
        const qr = mod.default ?? mod
        const url = await qr.toDataURL(value, {
          width: size,
          margin,
          errorCorrectionLevel: level,
          color: { dark, light },
        })
        if (cancelled) return
        setSrc(url)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    onCleanup(() => {
      cancelled = true
    })
  })

  return (
    <div
      class={cn('ew-qrcode', local.class)}
      style={{ width: `${local.size ?? 160}px`, height: `${local.size ?? 160}px` }}
    >
      <Show
        when={status() === 'ready'}
        fallback={
          <Show
            when={status() === 'error'}
            fallback={<div class="ew-qrcode__placeholder" aria-busy="true" />}
          >
            <div class="ew-qrcode__fallback">{local.fallback ?? t.qrcode.failed}</div>
          </Show>
        }
      >
        <img
          class="ew-qrcode__image"
          src={src()}
          width={local.size ?? 160}
          height={local.size ?? 160}
          alt={local.value}
        />
      </Show>
    </div>
  )
}
