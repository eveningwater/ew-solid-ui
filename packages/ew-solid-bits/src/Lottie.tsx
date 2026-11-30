import { createEffect, createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { cn } from './utils/cn'

type LottiePlayer = typeof import('lottie-web').default
type LottieAnimation = ReturnType<LottiePlayer['loadAnimation']>

export interface LottieProps {
  /** Lottie JSON 数据对象（与 src 二选一） */
  data?: unknown
  /** 动画 JSON 的 URL（与 data 二选一） */
  src?: string
  /** 循环播放，默认 true；数字表示循环次数 */
  loop?: boolean | number
  /** 是否自动播放，默认 true */
  autoplay?: boolean
  /** 播放速度，默认 1 */
  speed?: number
  /** 渲染器，默认 svg */
  renderer?: 'svg' | 'canvas'
  /** 容器宽度，默认撑满父级 */
  width?: number | string
  /** 容器高度，默认撑满父级 */
  height?: number | string
  /** 减弱动效时停在首帧，默认 true */
  respectReducedMotion?: boolean
  /** 语义描述；不传则对读屏隐藏 */
  ariaLabel?: string
  class?: string
  onComplete?: () => void
  onError?: (error: unknown) => void
}

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const toSize = (value?: number | string) =>
  value === undefined ? '100%' : typeof value === 'number' ? `${value}px` : value

/** Lottie 动画：lottie-web 作为可选依赖动态加载，未安装时静默降级 */
export function Lottie(props: LottieProps) {
  const [local] = splitProps(props, [
    'data',
    'src',
    'loop',
    'autoplay',
    'speed',
    'renderer',
    'width',
    'height',
    'respectReducedMotion',
    'ariaLabel',
    'class',
    'onComplete',
    'onError',
  ])

  const [host, setHost] = createSignal<HTMLDivElement>()
  let animation: LottieAnimation | undefined
  let disposed = false
  let first = true

  const stop = (value: number) => {
    if (!animation) return
    animation.goToAndStop(value, true)
  }

  const mount = async () => {
    const element = host()
    if (!element) return
    if (local.data === undefined && !local.src) return

    try {
      const module = await import('lottie-web')
      if (disposed) return
      const player = module.default

      animation?.destroy()
      element.innerHTML = ''

      animation = player.loadAnimation({
        container: element,
        renderer: local.renderer ?? 'svg',
        loop: local.loop ?? true,
        autoplay: false,
        ...(local.data !== undefined
          ? { animationData: local.data as Record<string, unknown> }
          : { path: local.src }),
      })
      animation.setSpeed(local.speed ?? 1)

      const reduce = local.respectReducedMotion !== false && prefersReducedMotion()
      if (local.autoplay === false || reduce) stop(0)
      else animation.play()

      animation.addEventListener('complete', () => local.onComplete?.())
    } catch (error) {
      local.onError?.(error)
    }
  }

  onMount(() => {
    void mount()
  })

  createEffect(() => {
    // 数据源 / 渲染器 / 循环方式变化时重新挂载
    void local.data
    void local.src
    void local.renderer
    void local.loop
    if (first) {
      first = false
      return
    }
    void mount()
  })

  createEffect(() => {
    animation?.setSpeed(local.speed ?? 1)
  })

  onCleanup(() => {
    disposed = true
    animation?.destroy()
    animation = undefined
  })

  return (
    <div
      ref={setHost}
      class={cn('ew-lottie', local.class)}
      style={{ width: toSize(local.width), height: toSize(local.height) }}
      role={local.ariaLabel ? 'img' : undefined}
      aria-label={local.ariaLabel}
      aria-hidden={local.ariaLabel ? undefined : 'true'}
    />
  )
}
