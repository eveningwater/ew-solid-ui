import { Show, createEffect, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { EWImage } from '../image'
import { Skeleton } from '../skeleton'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface QRCodeProps {
  /** 二维码内容 / QR code payload */
  value: string
  /** 尺寸（px），默认 160 / Size in px, defaults to 160 */
  size?: number
  /** 纠错级别，默认 M / Error-correction level, defaults to M */
  level?: 'L' | 'M' | 'Q' | 'H'
  /** 前景色，默认 #000000 / Foreground color, defaults to #000000 */
  color?: string
  /** 背景色，默认 #ffffff / Background color, defaults to #ffffff */
  bgColor?: string
  /** 静区宽度，默认 2 / Quiet-zone width, defaults to 2 */
  margin?: number
  /** 生成失败时的降级内容 / Fallback content when generation fails */
  fallback?: JSX.Element
  class?: string
}

type Status = 'loading' | 'ready' | 'error'

/**
 * 二维码：qrcode 按需动态加载（只在首次渲染时进入分包），
 * QR code: the qrcode package is loaded on demand (only on the first render it lands in a separate chunk),
 * 生成期间展示占位块，失败时渲染 fallback。
 * a placeholder is shown while generating and the fallback is rendered on failure.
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
            fallback={<Skeleton block class="ew-qrcode__placeholder" />}
          >
            <div class="ew-qrcode__fallback">{local.fallback ?? t.qrcode.failed}</div>
          </Show>
        }
      >
        {/* 生成的 data URL 直出 img，不需要预览与骨架 / The generated data URL goes straight into an img, so no preview or skeleton is needed */}
        <EWImage
          plain
          lazy={false}
          src={src()}
          alt={local.value}
          imgClass="ew-qrcode__image"
        />
      </Show>
    </div>
  )
}
