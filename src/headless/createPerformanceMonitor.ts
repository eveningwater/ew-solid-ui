import { createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM } from '@ew-color-picker/utils'

export type QualityLevel = 0 | 1 | 2

export interface PerformanceMonitorOptions {
  /** 目标帧率，默认 60 / Target frame rate, defaults to 60 */
  targetFps?: number
  /** 每档采样帧数，默认 30 / Frames per sample window, defaults to 30 */
  sampleSize?: number
  /**
   * 掉档阈值（相对目标帧率的比例）：数字表示低于该值就降一级（每窗口最多一级），
   * 数组为 [降到 1 档, 降到 2 档]，可在一个窗口内直接判定到 2 档；默认 [0.75, 0.5]。
   * Drop thresholds as a ratio of the target frame rate: a number degrades one level per window
   * whenever it is undershot, while an array is [drop to level 1, drop to level 2] and can jump
   * straight to level 2; defaults to [0.75, 0.5].
   */
  dropBelow?: number | [number, number]
  /** 回升阈值（比例），默认 0.9；配合 hysteresis 形成回差，避免档位来回抖 / Raise threshold as a ratio, defaults to 0.9; hysteresis widens the dead band so the level does not oscillate */
  raiseAbove?: number
  /**
   * 回差（比例），默认 0。回升需要超过 raiseAbove + hysteresis，
   * 掉档与回升之间因此留出缓冲带。
   * Hysteresis as a ratio, defaults to 0. Raising requires exceeding
   * raiseAbove + hysteresis, leaving a dead band between drops and raises.
   */
  hysteresis?: number
  /** 只降不升，默认 false；适合画质优先、不接受来回切换的场景 / Only degrade and never raise, defaults to false; useful when stable quality matters more than climbing back */
  degradeOnly?: boolean
  /** 每个采样窗口结束后的帧率回调 / Fired with the fps of each completed sample window */
  onSample?: (fps: number) => void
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

/** 把掉档配置归一成 [1 档阈值, 2 档阈值] / Normalize the drop configuration into [level 1 threshold, level 2 threshold] */
const normalizeDrop = (value: number | [number, number] | undefined): [number, number] =>
  Array.isArray(value) ? [value[0], value[1]] : [value ?? 0.75, value ?? 0.5]

/**
 * 帧率与画质档位监控：按 sampleSize 帧统计 fps，默认低于目标 50% 降到 2 档，
 * 低于 75% 降到 1 档，高于 90% 时逐级回升；阈值、回差与是否只降不升都可配置。
 * FPS and quality level monitor: aggregates sampleSize frames, drops to level 2 below 50%
 * of the target, to level 1 below 75%, and climbs back one level at a time above 90%;
 * thresholds, hysteresis and degrade-only behavior are configurable.
 */
export function createPerformanceMonitor(
  options: PerformanceMonitorOptions = {},
): PerformanceMonitorReturn {
  const targetFps = () => options.targetFps ?? 60
  const sampleSize = () => Math.max(1, options.sampleSize ?? 30)
  const raiseAbove = () => options.raiseAbove ?? 0.9
  const hysteresis = () => Math.max(0, options.hysteresis ?? 0)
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
    options.onSample?.(value)
    const ratio = targetFps() > 0 ? value / targetFps() : 1
    const current = level()
    let next: QualityLevel = current
    const drop = options.dropBelow
    if (typeof drop === 'number') {
      // 数字阈值：每窗口最多降一级 / A numeric threshold degrades at most one level per window
      if (ratio < drop) next = Math.min(2, current + 1) as QualityLevel
    } else {
      const [levelOneBelow, levelTwoBelow] = normalizeDrop(drop)
      if (ratio < levelTwoBelow) next = 2
      else if (ratio < levelOneBelow) next = 1
    }
    if (next === current && !options.degradeOnly && ratio > raiseAbove() + hysteresis()) {
      next = Math.max(0, current - 1) as QualityLevel
    }
    changeLevel(next)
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