import { createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM } from '@ew-color-picker/utils'

export type QualityLevel = 0 | 1 | 2

export interface PerformanceMonitorOptions {
  /** 目标帧率，默认 60 / Target frame rate, defaults to 60 */
  targetFps?: number
  /** 每档采样帧数，默认 30 / Frames per sample window, defaults to 30 */
  sampleSize?: number
  /** 档位变化回调 / Called whenever the quality level changes */
  onQualityChange?: (level: QualityLevel) => void
}

export interface PerformanceMonitorReturn {
  /** 最近一个采样窗口的帧率 / Frame rate of the latest sample window */
  fps: Accessor<number>
  /** 当前画质档位，0 最高 / Current quality level, 0 is the highest */
  level: Accessor<QualityLevel>
  /** 喂入一帧的耗时（毫秒）/ Feed one frame delta in milliseconds */
  sample: (delta: number) => void
  /** 启动内部 rAF 采样 / Start the internal rAF sampling */
  start: () => void
  /** 停止内部采样 / Stop the internal sampling */
  stop: () => void
  /** 清空采样与档位 / Clear samples and quality level */
  reset: () => void
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

/**
 * 帧率与画质档位监控：按 sampleSize 帧统计 fps，
 * 低于目标 50% 降到 2 档，低于 75% 降到 1 档，高于 90% 时逐级回升。
 * FPS and quality level monitor: aggregates sampleSize frames, drops to level 2 below 50%
 * of the target, to level 1 below 75%, and climbs back one level at a time above 90%.
 */
export function createPerformanceMonitor(
  options: PerformanceMonitorOptions = {},
): PerformanceMonitorReturn {
  const targetFps = () => options.targetFps ?? 60
  const sampleSize = () => Math.max(1, options.sampleSize ?? 30)
  const [fps, setFps] = createSignal(0)
  const [level, setLevel] = createSignal<QualityLevel>(0)
  let frames = 0
  let elapsed = 0
  let frame = 0
  let last = 0

  const changeLevel = (next: QualityLevel) => {
    if (next === level()) return
    setLevel(next)
    options.onQualityChange?.(next)
  }

  const sample = (delta: number) => {
    if (!Number.isFinite(delta) || delta <= 0) return
    frames += 1
    elapsed += delta
    if (frames < sampleSize()) return
    const value = Math.round((frames * 1000) / elapsed)
    frames = 0
    elapsed = 0
    setFps(value)
    const ratio = targetFps() > 0 ? value / targetFps() : 1
    const current = level()
    if (ratio < 0.5) changeLevel(2)
    else if (ratio < 0.75) changeLevel(1)
    else if (ratio > 0.9) changeLevel(Math.max(0, current - 1) as QualityLevel)
  }

  const start = () => {
    if (!canUseDOM() || frame) return
    last = now()
    const tick = (timestamp: number) => {
      frame = requestAnimationFrame(tick)
      const current = typeof timestamp === 'number' ? timestamp : now()
      const delta = current - last
      last = current
      sample(delta)
    }
    frame = requestAnimationFrame(tick)
  }

  const stop = () => {
    if (!frame) return
    cancelAnimationFrame(frame)
    frame = 0
  }

  const reset = () => {
    frames = 0
    elapsed = 0
    setFps(0)
    changeLevel(0)
  }

  // 创建即开始采样，卸载自动停止 / Sample from creation, stop on cleanup
  start()
  onCleanup(() => stop())

  return { fps, level, sample, start, stop, reset }
}