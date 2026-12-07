import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { createElementSize } from '../../headless/createElementSize'
import { createAnimationLoop } from '../../headless/createAnimationLoop'
import { useLocale } from '../../locale'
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

/** 容器尺寸与像素比 / Container size and pixel ratio */
export interface CanvasSize {
  /** CSS 宽度（px） / CSS width in pixels */
  width: number
  /** CSS 高度（px） / CSS height in pixels */
  height: number
  /** 夹取后的像素比 / Clamped device pixel ratio */
  dpr: number
}

export interface CanvasProps {
  /** devicePixelRatio 的夹取区间，默认 [1, 2] / Clamp range for devicePixelRatio, defaults to [1, 2] */
  dpr?: [number, number]
  /**
   * 绘制缓冲区由谁管理：'canvas' 由组件写入 canvas.width/height；
   * 'external' 只测量尺寸，交给 three 等渲染器自己 setSize/setPixelRatio。默认 'canvas'。
   * Who owns the drawing buffer: 'canvas' writes canvas.width/height; 'external' only measures
   * and leaves sizing to a renderer such as three. Defaults to 'canvas'.
   */
  bufferMode?: 'canvas' | 'external'
  /**
   * 画质档位：0 不限制、1 上限 1.5、2 上限 1。只降不升，优先级高于 dpr 上限；
   * 后处理、阴影等开关仍由使用方按同一档位处理。
   * Quality level capping the pixel ratio at 1.5 or 1. Only lowers and wins over the dpr range;
   * post-processing and shadows stay consumer-side but can follow the same level.
   */
  quality?: 0 | 1 | 2
  /** 上下文类型，默认 'webgl2'，创建失败回退 'webgl' / Context type, defaults to 'webgl2' and falls back to 'webgl' */
  contextType?: CanvasContextType
  /** 上下文首次创建与 webglcontextrestored 之后触发 / Fired on first creation and after webglcontextrestored */
  onCreated?: (context: CanvasContext) => void
  /** 每帧回调；存在时才启动渲染循环 / Per-frame callback; the loop only runs when provided */
  onFrame?: (frame: CanvasFrameInfo) => void
  /** 容器尺寸或像素比变化后触发，用于同步相机 aspect / renderer.setSize */
  onResize?: (size: CanvasSize) => void
  /** 暂停渲染循环并保留最后一帧，默认 false / Pause the loop and keep the last frame, defaults to false */
  paused?: boolean
  /** 常驻叠层，始终显示在画布上方（如 LoadingOverlay）/ Always-on overlay above the canvas, e.g. LoadingOverlay */
  overlay?: JSX.Element
  /** 根容器引用，供 createPointer / createFullscreen 等需要真实元素的工具使用
   * Root container ref for utilities such as createPointer / createFullscreen that need a real element */
  ref?: (element: HTMLDivElement) => void
  /** 无法创建上下文（或上下文丢失）时的占位 / Placeholder when no context can be created or after context loss */
  fallback?: JSX.Element
  ariaLabel?: string
  /** 画布语义：静态画面用 'img'（默认），可交互画布用 'application' 让读屏进入应用模式
   * Canvas semantics: 'img' (default) for static content, 'application' for interactive canvases */
  role?: 'img' | 'application'
  /** 键盘焦点顺序；role 为 application 且未显式传入时默认 0 / Tab order; defaults to 0 for the application role when not set */
  tabindex?: number
  /** 触摸行为；不传时由 CSS 设为 none，传 'pan-y' 等可恢复页面滚动
   * Touch behavior; CSS sets none by default, pass 'pan-y' and so on to restore page scrolling */
  touchAction?: string
  class?: string
  style?: JSX.CSSProperties
  /** 上下文就绪前显示的内容，作为 loading 插槽 / Content shown before the context is ready, used as a loading slot */
  children?: JSX.Element
}

/** 无法创建上下文时的默认提示由 locale.canvas.fallback 提供 / The default hint comes from locale.canvas.fallback */

/**
 * 画布：负责容器尺寸、像素比、上下文生命周期与渲染循环，绘制逻辑交给 onCreated / onFrame。
 * Canvas: owns container size, pixel ratio, context lifecycle and the render loop,
 * leaving drawing to onCreated / onFrame.
 */
export function Canvas(props: CanvasProps) {
  const [local] = splitProps(props, [
    'dpr',
    'bufferMode',
    'quality',
    'contextType',
    'onCreated',
    'onFrame',
    'onResize',
    'paused',
    'overlay',
    'ref',
    'fallback',
    'ariaLabel',
    'role',
    'tabindex',
    'touchAction',
    'class',
    'style',
    'children',
  ])

  const t = useLocale()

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

  /** 画质档位对应的像素比上限 / Pixel ratio cap for each quality level */
  const qualityMax = () => {
    if (local.quality === 1) return 1.5
    if (local.quality === 2) return 1
    return Infinity
  }

  /** 把 devicePixelRatio 夹到 dpr 区间与画质上限内 / Clamp devicePixelRatio into the configured range and quality cap */
  const pixelRatio = () => {
    const [a, b] = local.dpr ?? [1, 2]
    const min = Math.min(a, b)
    const max = Math.max(a, b)
    return Math.min(Math.max(size.dpr() || 1, min), max, qualityMax())
  }

  /** 用容器 CSS 尺寸 × 像素比设置绘制缓冲区；'external' 模式下交给渲染器 / Size the buffer from the CSS size times the pixel ratio; 'external' leaves it to the renderer */
  const syncSurface = () => {
    const canvas = surfaceEl
    if (!canvas) return
    // external 模式只测量不写 buffer，避免与 renderer.setSize 双重记账 / Only measure in external mode to avoid double bookkeeping with renderer.setSize
    if (local.bufferMode === 'external') return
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
    if (!local.paused) loop?.start()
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

  // 容器尺寸或像素比变化时重建绘制缓冲区并通知使用方
  // Rebuild the drawing buffer and notify the consumer when the container size or pixel ratio changes
  createEffect(() => {
    const width = size.width()
    const height = size.height()
    const dpr = pixelRatio()
    syncSurface()
    if (width > 0 && height > 0) local.onResize?.({ width, height, dpr })
  })

  // paused 只启停循环，不销毁上下文，保留最后一帧 / paused only toggles the loop and keeps the last frame
  // 上下文缺失、创建失败或已丢失时同样不启动，避免 onFrame 每帧空跑
  // Also skip the loop without a live context so onFrame never runs against a failed/lost context
  const canRun = () => Boolean(context()) && !failed() && !lost() && !local.paused
  createEffect(() => {
    if (!loop) return
    if (canRun()) loop.start()
    else loop.stop()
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
        local.ref?.(el)
      }}
    >
      <canvas
        class="ew-canvas__surface"
        ref={el => {
          surfaceEl = el
        }}
        role={local.role ?? 'img'}
        tabindex={local.tabindex ?? (local.role === 'application' ? 0 : undefined)}
        style={local.touchAction ? { 'touch-action': local.touchAction } : undefined}
        aria-label={local.ariaLabel ?? t.canvas.label}
      />
      <Show when={local.overlay}>
        <div class="ew-canvas__slot">{local.overlay}</div>
      </Show>
      <Show
        when={failed() || lost()}
        fallback={
          <Show when={!context()}>
            <div class="ew-canvas__overlay">{local.children}</div>
          </Show>
        }
      >
        <div class="ew-canvas__overlay ew-canvas__overlay--fallback">
          {local.fallback ?? <span class="ew-canvas__hint">{t.canvas.fallback}</span>}
        </div>
      </Show>
    </div>
  )
}