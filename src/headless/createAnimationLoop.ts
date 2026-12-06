import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM } from '@ew-color-picker/utils'

export interface AnimationLoopFrame {
  /** 距上一帧的毫秒数 / Milliseconds since the previous frame */
  delta: number
  /** 本次 start 后累计毫秒数 / Milliseconds accumulated since the current start */
  elapsed: number
  /** 最近帧平滑后的帧率，取整 / Smoothed frame rate, rounded */
  fps: number
}

export interface AnimationLoopOptions {
  /** 页面隐藏时是否暂停，默认 true / Pause while the page is hidden, defaults to true */
  pauseOnHidden?: boolean
}

export interface AnimationLoopReturn {
  /** 启动循环，重复调用无副作用 / Start the loop, idempotent */
  start: () => void
  /** 停止并取消下一帧 / Stop and cancel the pending frame */
  stop: () => void
  /** 循环是否处于运行意图（隐藏暂停期间仍为 true）/ Whether the loop is meant to run, still true while paused by visibility */
  running: Accessor<boolean>
}

/** 帧率取最近 30 帧的滑窗平均 / FPS averages the latest 30 frames */
const FPS_WINDOW = 30

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

/**
 * 单个 requestAnimationFrame 循环，回调拿到 delta / elapsed / fps。
 * 隐藏页面默认暂停，恢复可见后自动继续；用户 stop 后不再自动恢复。
 * A single rAF loop handing delta / elapsed / fps to the callback. Hidden pages pause by
 * default and resume when visible again, but a user stop is never auto-resumed.
 */
export function createAnimationLoop(
  callback: (frame: AnimationLoopFrame) => void,
  options: AnimationLoopOptions = {},
): AnimationLoopReturn {
  const [running, setRunning] = createSignal(false)
  const deltas: number[] = []
  let frame = 0
  let last = 0
  let elapsed = 0

  const cancel = () => {
    if (!frame) return
    cancelAnimationFrame(frame)
    frame = 0
  }

  const tick = (timestamp: number) => {
    frame = 0
    if (!running()) return
    const current = typeof timestamp === 'number' ? timestamp : now()
    const delta = Math.max(0, current - last)
    last = current
    elapsed += delta
    deltas.push(delta)
    if (deltas.length > FPS_WINDOW) deltas.shift()
    const total = deltas.reduce((sum, value) => sum + value, 0)
    callback({
      delta,
      elapsed,
      fps: total > 0 ? Math.round((deltas.length * 1000) / total) : 0,
    })
    // 回调里可能调用 stop，需要再判断一次 / The callback may call stop, check again
    if (running()) frame = requestAnimationFrame(tick)
  }

  const start = () => {
    if (!canUseDOM() || frame || running()) return
    deltas.length = 0
    elapsed = 0
    last = now()
    setRunning(true)
    frame = requestAnimationFrame(tick)
  }

  const stop = () => {
    cancel()
    setRunning(false)
    deltas.length = 0
    elapsed = 0
    last = 0
  }

  createEffect(() => {
    if (!canUseDOM() || options.pauseOnHidden === false) return
    const onVisibilityChange = () => {
      if (!running()) return
      if (document.visibilityState === 'hidden') {
        cancel()
        return
      }
      // 恢复可见后重置 last，避免把隐藏期间的间隔算进 delta / Reset last so the hidden gap never becomes a huge delta
      if (!frame) {
        last = now()
        frame = requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    onCleanup(() => document.removeEventListener('visibilitychange', onVisibilityChange))
  })

  onCleanup(() => cancel())

  return { start, stop, running }
}