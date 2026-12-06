import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM } from '@ew-color-picker/utils'

export interface IdleOptions {
  /** 空闲判定时长（ms），默认 3000 / Idle threshold in ms, defaults to 3000 */
  timeout?: number
  /** 是否立即开始首次计时，默认 true / Start the first timer immediately, defaults to true */
  initial?: boolean
  /** 监听目标，默认 document / Listen target, document by default */
  target?: HTMLElement | Document
  /** 自定义活动事件名 / Custom activity event names */
  events?: string[]
}

export interface IdleReturn {
  /** 是否处于空闲 / Whether the user is idle */
  idle: Accessor<boolean>
  /** 手动重启计时 / Restart the timer manually */
  reset: () => void
}

const DEFAULT_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']

/**
 * 用户空闲检测：任意活动事件重置计时器，超时后置为 idle。
 * Idle detection: any activity event restarts the timer and the timeout flips it to idle.
 */
export function createIdle(options: IdleOptions = {}): IdleReturn {
  const timeout = () => Math.max(0, options.timeout ?? 3000)
  const [idle, setIdle] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const clear = () => {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
  }

  const reset = () => {
    clear()
    setIdle(false)
    if (!canUseDOM()) return
    timer = setTimeout(() => setIdle(true), timeout())
  }

  createEffect(() => {
    if (!canUseDOM()) return
    const target = options.target ?? document
    const events = options.events ?? DEFAULT_EVENTS
    const onActivity = () => reset()
    for (const name of events) target.addEventListener(name, onActivity, { passive: true })
    if (options.initial !== false) reset()
    onCleanup(() => {
      for (const name of events) target.removeEventListener(name, onActivity)
      clear()
    })
  })

  return { idle, reset }
}