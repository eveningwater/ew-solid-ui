import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { isBrowser } from '@ew-color-picker/utils'

export interface UseFileDropOptions {
  /** 松手时回调，拿到文件列表 / Called with the dropped files */
  onDrop?: (files: File[]) => void
  /** 是否监听，默认 true；关闭后解除监听 / Whether to listen, defaults to true; turning it off removes the listeners */
  enabled?: boolean | Accessor<boolean>
  /** 监听目标，默认 document / Listen target, document by default */
  target?: HTMLElement | Document | (() => HTMLElement | Document | null | undefined)
  /** 自定义拖拽过滤，默认只认带 Files 的拖拽 / Custom drag filter; only drags carrying Files pass by default */
  accept?: (event: DragEvent) => boolean
}

export interface UseFileDropReturn {
  /** 是否有文件正拖在目标上 / Whether files are currently dragged over the target */
  dragging: Accessor<boolean>
  /** 替换松手回调，避免闭包读到过期状态 / Replace the drop handler so stale closures cannot fire */
  setHandler: (handler: (files: File[]) => void) => void
}

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false

/**
 * 页面级拖拽上传：在目标（默认 document）上监听 dragenter / dragleave / dragover / drop，
 * 用深度计数判断是否真正离开，松手后把文件交给 onDrop。
 * Page-level drag and drop: listens on a target (document by default) for
 * dragenter / dragleave / dragover / drop, uses a depth counter to tell whether the
 * pointer really left, and hands dropped files to onDrop.
 */
export function useFileDrop(options: UseFileDropOptions = {}): UseFileDropReturn {
  const [dragging, setDragging] = createSignal(false)
  let handler = options.onDrop

  const readEnabled = () => (typeof options.enabled === 'function' ? options.enabled() : options.enabled ?? true)
  const readTarget = () => {
    const target = typeof options.target === 'function' ? options.target() : options.target
    return target ?? (isBrowser ? document : undefined)
  }

  createEffect(() => {
    if (!isBrowser || !readEnabled()) {
      setDragging(false)
      return
    }
    const target = readTarget()
    if (!target) return
    const accept = (event: DragEvent) => (options.accept ?? hasFiles)(event)

    // 子元素之间会反复触发 enter / leave，用计数判断是否真正离开 / enter and leave fire between children; count them to know when the pointer really left
    let depth = 0
    const onEnter = (event: Event) => {
      const drag = event as DragEvent
      if (!accept(drag)) return
      depth++
      setDragging(true)
    }
    const onLeave = (event: Event) => {
      const drag = event as DragEvent
      if (!accept(drag)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const onOver = (event: Event) => {
      const drag = event as DragEvent
      if (accept(drag)) drag.preventDefault()
    }
    const onDrop = (event: Event) => {
      const drag = event as DragEvent
      if (!accept(drag)) return
      drag.preventDefault()
      depth = 0
      setDragging(false)
      handler?.(Array.from(drag.dataTransfer?.files ?? []))
    }

    target.addEventListener('dragenter', onEnter)
    target.addEventListener('dragleave', onLeave)
    target.addEventListener('dragover', onOver)
    target.addEventListener('drop', onDrop)
    onCleanup(() => {
      target.removeEventListener('dragenter', onEnter)
      target.removeEventListener('dragleave', onLeave)
      target.removeEventListener('dragover', onOver)
      target.removeEventListener('drop', onDrop)
    })
  })

  return {
    dragging,
    setHandler: next => {
      handler = next
    },
  }
}