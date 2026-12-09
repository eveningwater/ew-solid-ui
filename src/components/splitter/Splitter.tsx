import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { off, on } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export interface SplitterPanel {
  content: JSX.Element
  /** 初始占比（%），默认 50 / Initial percentage, defaults to 50 */
  size?: number
  /** 拖动时允许的最小占比，默认 10 / Minimum allowed percentage while dragging, defaults to 10 */
  min?: number
  /** 拖动时允许的最大占比，默认 90 / Maximum allowed percentage while dragging, defaults to 90 */
  max?: number
}

export interface SplitterProps {
  /** 固定两栏：拖动分隔条调整占比 / Fixed two panes resized by dragging the divider */
  panels: [SplitterPanel, SplitterPanel]
  /** horizontal 左右分栏，vertical 上下分栏 / horizontal splits left-right, vertical splits top-bottom */
  orientation?: 'horizontal' | 'vertical'
  onResize?: (sizes: [number, number]) => void
  class?: string
}

/** 分栏容器：Pointer Events 拖动 + separator 键盘微调 / Splitter container: Pointer Events dragging plus separator keyboard nudging */
export function Splitter(props: SplitterProps) {
  const [local] = splitProps(props, ['panels', 'orientation', 'onResize', 'class'])
  const [first, second] = local.panels
  const initial = first.size ?? 50

  const [sizes, setSizes] = createSignal<[number, number]>([initial, 100 - initial])
  const [dragging, setDragging] = createSignal(false)
  let containerEl: HTMLDivElement | undefined

  const orientation = () => local.orientation ?? 'horizontal'
  const minSize = () => first.min ?? 10
  const maxSize = () => first.max ?? 90

  const apply = (next: number) => {
    const value = Math.min(maxSize(), Math.max(minSize(), next))
    const rest = 100 - value
    setSizes([value, rest])
    local.onResize?.([value, rest])
  }

  const onPointerDown = (event: PointerEvent) => {
    const el = containerEl
    if (!el) return
    event.preventDefault()
    setDragging(true)
    const rect = el.getBoundingClientRect()

    const move = (moveEvent: PointerEvent) => {
      const ratio =
        orientation() === 'horizontal'
          ? (moveEvent.clientX - rect.left) / rect.width
          : (moveEvent.clientY - rect.top) / rect.height
      apply(ratio * 100)
    }
    const up = () => {
      setDragging(false)
      off(window, 'pointermove', move as EventListener)
      off(window, 'pointerup', up)
    }
    on(window, 'pointermove', move as EventListener)
    on(window, 'pointerup', up)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const horizontal = orientation() === 'horizontal'
    const step = event.shiftKey ? 10 : 2
    switch (event.key) {
      case horizontal ? 'ArrowLeft' : 'ArrowUp':
        apply(sizes()[0] - step)
        break
      case horizontal ? 'ArrowRight' : 'ArrowDown':
        apply(sizes()[0] + step)
        break
      case 'Home':
        apply(minSize())
        break
      case 'End':
        apply(maxSize())
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div
      class={cn(
        'ew-splitter',
        `ew-splitter--${orientation()}`,
        dragging() && 'ew-splitter--dragging',
        local.class,
      )}
      ref={el => {
        containerEl = el
      }}
    >
      <div class="ew-splitter__panel" style={{ 'flex-basis': `${sizes()[0]}%` }}>
        {first.content}
      </div>
      <div
        class="ew-splitter__bar"
        role="separator"
        tabindex={0}
        aria-orientation={orientation() === 'horizontal' ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(sizes()[0])}
        aria-valuemin={minSize()}
        aria-valuemax={maxSize()}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      >
        <Show when={dragging()}>
          <span class="ew-splitter__mask" aria-hidden="true" />
        </Show>
      </div>
      <div class="ew-splitter__panel" style={{ 'flex-basis': `${sizes()[1]}%` }}>
        {second.content}
      </div>
    </div>
  )
}
