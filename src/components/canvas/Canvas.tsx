import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { createElementSize } from '../../headless/createElementSize'
import { createAnimationLoop } from '../../headless/createAnimationLoop'
import { cn } from '../../utils/cn'

/** 一帧的计时信息，与 createAnimationLoop 的回调参数一致 / Per-frame timing, matching createAnimationLoop's callback */
export interface CanvasFrameInfo {
  /** 与上一帧的间隔（ms） / Milliseconds since the previous frame */
  delta: number
  /** 自循环启动起的累计时间（ms） / Milliseconds since the loop started */
  elapsed: number
  /** 最近一秒的帧率 / Frames per second over the last second */
  fps: number
}

/** 上下文创建结果 / The result of creating a drawing context */
export interface CanvasContext {
  canvas: HTMLCanvasElement
  /**
   * WebGL 上下文；contextType 为 '2d' 时实际是 CanvasRenderingContext2D，
   * 类型按约定收窄，使用方需按自己传入的 contextType 断言。
   * WebGL context; in '2d' mode this is really a CanvasRenderingContext2D. The type is
   * narrowed by contract, so cast it according to the contextType you passed.
   */
  gl: WebGLRenderingContext | WebGL2RenderingContext | null
}

export type CanvasContextType = 'webgl2' | 'webgl' | '2d'

export interface CanvasProps {
  /** devicePixelRatio 的夹取区间，默认 [1, 2] / Clamp range for devicePixelRatio, defaults to [1, 2] */
  dpr?: [number, number]
  /** 上下文类型，默认 'webgl2'，创建失败回退 'webgl' / Context type, defaults to 'webgl2' and falls back to 'webgl' */
  contextType?: CanvasContextType
  /** 上下文首次创建与 webglcontextrestored 之后触发 / Fired on first creation and after webglcontextrestored */
  onCreated?: (context: CanvasContext) => void
  /** 每帧回调；存在时才启动渲染循环 / Per-frame callback; the loop only runs when provided */
  onFrame?: (frame: CanvasFrameInfo) => void
  /** 无法创建上下文（或上下文丢失）时的占位 / Placeholder when no context can be created or after context loss */
  fallback?: JSX.Element
  ariaLabel?: string
  class?: string
  style?: JSX.CSSProperties
  /** 上下文就绪前显示的内容，作为 loading 插槽 / Content shown before the context is ready, used as a loading slot */
  children?: JSX.Element
}

/** 无法创建上下文时的默认提示 / Default hint when the context cannot be created */
const DEFAULT_FALLBACK = 'Canvas is not available'

/**
 * 画布：负责容器尺寸、像素比、上下文生命周期与渲染循环，绘制逻辑交给 onCreated / onFrame。
 * Canvas: owns container size, pixel ratio, context lifecycle and the render loop,
 * leaving drawing to onCreated / onFrame.
 */
export function Canvas(props: CanvasProps) {
  const [local] = splitProps(props, [
    'dpr',
    'contextType',
    'onCreated',
    'onFrame',
    'fallback',
    'ariaLabel',
    'class',
    'style',
    'children',
  ])

  let containerEl: HTMLDivElement | undefined
  let surfaceEl: HTMLCanvasElement | undefined

  const size = createElementSize(() => containerEl, { dpr: true })
  const [context, setContext] = createSignal<CanvasContext | null>(null)
  // 只有 onMount 之后才会置位，保证 SSR 不渲染 fallback / Only set after onMount so SSR never renders the fallback
  const [failed, setFailed] = createSignal(false)
  const [lost, setLost] = createSignal(false)

  // onFrame 是创建期的选择：存在才建循环，卸载时统一停止
  // onFrame is a creation-time choice: the loop only exists when provided and stops on cleanup
  const loop = local.onFrame
    ? createAnimationLoop(frame => local.onFrame?.(frame), { pauseOnHidden: true })
    : undefined

  /** 把 devicePixelRatio 夹到 dpr 区间内 / Clamp devicePixelRatio into the configured range */
  const pixelRatio = () => {
    const [a, b] = local.dpr ?? [1, 2]
    const min = Math.min(a, b)
    const max = Math.max(a, b)
    return Math.min(Math.max(size.dpr() || 1, min), max)
  }

  /** 用容器 CSS 尺寸 × 像素比设置绘制缓冲区 / Size the drawing buffer from the container's CSS size times the pixel ratio */
  const syncSurface = () => {
    const canvas = surfaceEl
    if (!canvas) return
    const ratio = pixelRatio()
    canvas.width = Math.max(1, Math.round(size.width() * ratio))
    canvas.height = Math.max(1, Math.round(size.height() * ratio))
  }

  /** 按 contextType 创建上下文，webgl2 失败时回退 webgl / Create the context for contextType, falling back from webgl2 to webgl */
  const createContext = (canvas: HTMLCanvasElement): CanvasContext | null => {
    const requested = local.contextType ?? 'webgl2'
    if (requested === '2d') {
      const ctx2d = canvas.getContext('2d')
      // 2d 上下文按接口约定收窄为 gl / The 2d context is narrowed into gl by the interface contract
      return ctx2d
        ? { canvas, gl: ctx2d as unknown as WebGLRenderingContext }
        : null
    }

    const gl =
      requested === 'webgl2'
        ? (canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
        : canvas.getContext('webgl')

    return gl ? { canvas, gl: gl as WebGLRenderingContext } : null
  }

  /** 创建上下文并通知使用方；失败时切换到 fallback / Create the context, notify the consumer and switch to the fallback on failure */
  const attach = () => {
    const canvas = surfaceEl
    if (!canvas) return
    const next = createContext(canvas)
    if (!next) {
      setContext(null)
      setFailed(true)
      return
    }
    syncSurface()
    setFailed(false)
    setLost(false)
    setContext(next)
    local.onCreated?.(next)
    loop?.start()
  }

  const handleLost = (event: Event) => {
    // 阻止默认行为浏览器才不会永久废弃该上下文 / Without preventDefault the browser may drop the context for good
    event.preventDefault()
    loop?.stop()
    setLost(true)
  }

  const handleRestored = () => {
    // 恢复后重新取上下文并重新通知使用方 / Re-acquire the context and notify the consumer again
    attach()
  }

  onMount(() => {
    const canvas = surfaceEl
    if (!canvas) return
    canvas.addEventListener('webglcontextlost', handleLost)
    canvas.addEventListener('webglcontextrestored', handleRestored)
    attach()
  })

  // 容器尺寸或像素比变化时重建绘制缓冲区 / Rebuild the drawing buffer when the container size or pixel ratio changes
  createEffect(() => {
    // 读取依赖，保证尺寸变化能被追踪 / Read the dependencies so size changes are tracked
    size.width()
    size.height()
    pixelRatio()
    syncSurface()
  })

  onCleanup(() => {
    const canvas = surfaceEl
    canvas?.removeEventListener('webglcontextlost', handleLost)
    canvas?.removeEventListener('webglcontextrestored', handleRestored)
    loop?.stop()
  })

  return (
    <div
      class={cn('ew-canvas', local.class)}
      style={local.style}
      ref={el => {
        containerEl = el
        size.ref(el)
      }}
    >
      <canvas
        class="ew-canvas__surface"
        ref={el => {
          surfaceEl = el
        }}
        role="img"
        aria-label={local.ariaLabel ?? 'Canvas'}
      />
      <Show
        when={failed() || lost()}
        fallback={
          <Show when={!context()}>
            <div class="ew-canvas__overlay">{local.children}</div>
          </Show>
        }
      >
        <div class="ew-canvas__overlay ew-canvas__overlay--fallback">
          {local.fallback ?? <span class="ew-canvas__hint">{DEFAULT_FALLBACK}</span>}
        </div>
      </Show>
    </div>
  )
}