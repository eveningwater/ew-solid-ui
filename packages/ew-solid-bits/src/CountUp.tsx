import { createEffect, createMemo, createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { cn } from './utils/cn'

export interface CountUpProps {
  /** 目标数值 */
  value: number
  /** 起始数值，默认 0 */
  start?: number
  /** 动画时长（毫秒），默认 1200 */
  duration?: number
  /** 小数位，默认 0 */
  decimals?: number
  prefix?: string
  suffix?: string
  /** 千分位，默认 true */
  separator?: boolean
  /** 进入视口后再播放，默认 true */
  inView?: boolean
  class?: string
}

const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3)

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** 数字滚动：进入视口后从 start 过渡到 value，尊重减弱动效设置 */
export function CountUp(props: CountUpProps) {
  const [local] = splitProps(props, [
    'value',
    'start',
    'duration',
    'decimals',
    'prefix',
    'suffix',
    'separator',
    'inView',
    'class',
  ])

  const [display, setDisplay] = createSignal(local.start ?? 0)
  const [host, setHost] = createSignal<HTMLSpanElement>()
  let current = local.start ?? 0
  let frame = 0
  let started = false

  const formatter = createMemo(
    () =>
      new Intl.NumberFormat('en-US', {
        minimumFractionDigits: local.decimals ?? 0,
        maximumFractionDigits: local.decimals ?? 0,
        useGrouping: local.separator !== false,
      }),
  )

  const rendered = () => `${local.prefix ?? ''}${formatter().format(display())}${local.suffix ?? ''}`

  const animate = (target: number) => {
    cancelAnimationFrame(frame)
    if (prefersReducedMotion()) {
      current = target
      setDisplay(target)
      return
    }
    const from = current
    const duration = local.duration ?? 1200
    const begin = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - begin) / duration, 1)
      current = from + (target - from) * easeOutCubic(progress)
      setDisplay(current)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else current = target
    }
    frame = requestAnimationFrame(tick)
  }

  const play = () => {
    started = true
    animate(local.value)
  }

  onMount(() => {
    const element = host()
    if (!element) return

    if (local.inView === false || typeof IntersectionObserver !== 'function') {
      play()
      onCleanup(() => cancelAnimationFrame(frame))
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect()
          play()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(element)
    onCleanup(() => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    })
  })

  // 目标值变化时重新播放
  createEffect((previous: number | undefined) => {
    const target = local.value
    if (previous !== undefined && started && target !== previous) animate(target)
    return target
  })

  return (
    <span ref={setHost} class={cn('ew-count-up', local.class)}>
      {rendered()}
    </span>
  )
}
