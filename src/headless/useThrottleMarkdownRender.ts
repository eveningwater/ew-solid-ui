import { createEffect, createMemo, createSignal, onCleanup, type Accessor } from 'solid-js'
import { isFunction } from '@ew-color-picker/utils'

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())

export interface UseThrottleMarkdownOptions {
  /** 两次更新的最长间隔，默认 2000ms / Longest gap between updates, defaults to 2000ms */
  maxWait?: number
  /** 下次更新的等待倍数，默认 2；按上次渲染耗时乘以该值 / Wait multiplier, defaults to 2, applied to the last render cost */
  factor?: number
}

/**
 * 流式过程中按渲染耗时节流 Markdown 内容的更新：
 * 更新输出时记录开始时间，提交后按耗时 × factor（不超过 maxWait）算出下次允许更新的时间点；
 * 新内容在到期时更新，连续输入合并为最新内容。关闭节流时直接返回最新内容。
 * Throttle Markdown updates by render cost while streaming: after each commit the next allowed
 * time is the render cost times `factor`, capped by `maxWait`; new content waits for that point
 * and bursts collapse into the latest value. With throttling off the latest value is returned.
 */
export function useThrottleMarkdownRender(
  content: Accessor<string>,
  enabled: Accessor<boolean> | boolean = true,
  options: UseThrottleMarkdownOptions = {},
): Accessor<string> {
  const active = () => (isFunction(enabled) ? enabled() : enabled)
  const maxWait = () => options.maxWait ?? 2000
  const factor = () => options.factor ?? 2
  const startedAt = { current: now() }
  const updatableAt = { current: 0 }
  const [output, setOutput] = createSignal(content())
  let wasActive = false

  createEffect(() => {
    // 输出变化后重新计算下次可更新时间 / Recompute the next allowed time after each commit
    output()
    const current = now()
    updatableAt.current = current + Math.min(maxWait(), (current - startedAt.current) * factor())
  })

  createEffect(() => {
    if (!active()) {
      wasActive = false
      return
    }
    const next = content()
    const update = () => {
      startedAt.current = now()
      setOutput(next)
    }
    // 重新开启节流时先同步到最新内容，避免切回流式状态时闪回旧文本 / Sync to the latest content when throttling is re-enabled so streaming never flashes older text
    if (!wasActive) {
      wasActive = true
      update()
      return
    }
    const delay = updatableAt.current - now()
    if (delay <= 0) {
      update()
      return
    }
    const timer = setTimeout(update, delay)
    // Solid 的 effect 不接收返回的清理函数，必须显式注册，否则连续输入会留下旧定时器把内容写回旧值 / Solid ignores a returned cleanup; register it explicitly or a stale timer would write old content back
    onCleanup(() => clearTimeout(timer))
  })

  return createMemo(() => (active() ? output() : content()))
}