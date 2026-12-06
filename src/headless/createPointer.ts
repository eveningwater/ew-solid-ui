import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, isFunction } from '@ew-color-picker/utils'

export interface PointerOptions {
  /** 是否在 window 上监听 pointerup，避免移出元素后 isDown 卡住，默认 true / Listen for pointerup on window so isDown never sticks, defaults to true */
  trackRelease?: boolean
}

export interface PointerReturn {
  /** 相对目标元素左上角的 X（px）/ X relative to the target's top-left corner */
  x: Accessor<number>
  /** 相对目标元素左上角的 Y（px）/ Y relative to the target's top-left corner */
  y: Accessor<number>
  /** 归一化设备坐标 X（-1 到 1）/ Normalized device X from -1 to 1 */
  ndcX: Accessor<number>
  /** 归一化设备坐标 Y（顶部 1，底部 -1）/ Normalized device Y, 1 at the top and -1 at the bottom */
  ndcY: Accessor<number>
  /** 指针是否在目标元素内 / Whether the pointer is inside the target */
  inside: Accessor<boolean>
  /** 主指针是否按下 / Whether the primary pointer is down */
  isDown: Accessor<boolean>
}

/**
 * 追踪指针位置并换算成 NDC，供相机拾取、悬停反馈使用。
 * 只读取事件，不 preventDefault，不抢 OrbitControls 等交互；触摸与鼠标统一走 Pointer Events。
 * Track pointer position and convert it to NDC for camera picking or hover feedback. It only
 * reads events and never prevents default, so controllers such as OrbitControls keep working.
 */
export function createPointer(
  target: HTMLElement | (() => HTMLElement | undefined) | undefined,
  options: PointerOptions = {},
): PointerReturn {
  const [x, setX] = createSignal(0)
  const [y, setY] = createSignal(0)
  const [ndcX, setNdcX] = createSignal(0)
  const [ndcY, setNdcY] = createSignal(0)
  const [inside, setInside] = createSignal(false)
  const [isDown, setIsDown] = createSignal(false)

  createEffect(() => {
    if (!canUseDOM()) return
    const element = isFunction(target) ? target() : target
    if (!element) return

    const move = (event: PointerEvent) => {
      // 多指触摸只取主指针 / Only the primary pointer is tracked for multi-touch
      if (event.isPrimary === false) return
      const rect = element.getBoundingClientRect()
      const nextX = event.clientX - rect.left
      const nextY = event.clientY - rect.top
      setX(nextX)
      setY(nextY)
      setInside(nextX >= 0 && nextY >= 0 && nextX <= rect.width && nextY <= rect.height)
      setNdcX(rect.width > 0 ? (nextX / rect.width) * 2 - 1 : 0)
      setNdcY(rect.height > 0 ? 1 - (nextY / rect.height) * 2 : 0)
    }

    const down = (event: PointerEvent) => {
      move(event)
      if (event.isPrimary !== false) setIsDown(true)
    }
    const up = () => setIsDown(false)
    const leave = () => setInside(false)

    element.addEventListener('pointermove', move as EventListener, { passive: true })
    element.addEventListener('pointerdown', down as EventListener, { passive: true })
    element.addEventListener('pointerleave', leave)
    const releaseTarget: HTMLElement | Window =
      options.trackRelease === false ? element : window
    releaseTarget.addEventListener('pointerup', up)
    releaseTarget.addEventListener('pointercancel', up)

    onCleanup(() => {
      element.removeEventListener('pointermove', move as EventListener)
      element.removeEventListener('pointerdown', down as EventListener)
      element.removeEventListener('pointerleave', leave)
      releaseTarget.removeEventListener('pointerup', up)
      releaseTarget.removeEventListener('pointercancel', up)
    })
  })

  return { x, y, ndcX, ndcY, inside, isDown }
}