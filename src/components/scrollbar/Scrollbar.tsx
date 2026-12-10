import { Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { canUseDOM, off, on } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export interface ScrollbarScrollState {
  scrollTop: number
  scrollLeft: number
}

export interface ScrollbarInstance {
  /** 滚动容器 / Scroll container */
  wrapRef?: HTMLElement
  /** 内容容器 / Content container */
  viewRef?: HTMLElement
  /** 设置纵向偏移 / Set the vertical offset */
  setScrollTop: (top: number) => void
  /** 设置横向偏移 / Set the horizontal offset */
  setScrollLeft: (left: number) => void
  /** 重新测量内容与容器尺寸 / Re-measure the content and container */
  update: () => void
}

export interface ScrollbarProps {
  /** 固定高度，数字按 px / Fixed height; numbers are px */
  height?: number | string
  /** 最大高度，数字按 px / Maximum height; numbers are px */
  maxHeight?: number | string
  /** 使用浏览器原生滚动条，只保留滚动容器 / Keep the native scrollbar and only render the scroll container */
  native?: boolean
  /** 始终显示滑块，而不是悬停才显示 / Always show the thumbs instead of revealing them on hover */
  always?: boolean
  /** 滑块最小长度（px），默认 20 / Minimum thumb length in px, defaults to 20 */
  minSize?: number
  /** 根节点标签，默认 div / Root tag, defaults to div */
  tag?: string
  /** 滚动容器类名 / Class name of the scroll container */
  wrapClass?: string
  /** 滚动容器内联样式 / Inline styles of the scroll container */
  wrapStyle?: JSX.CSSProperties
  /** 内容容器类名 / Class name of the content container */
  viewClass?: string
  /** 内容容器内联样式 / Inline styles of the content container */
  viewStyle?: JSX.CSSProperties
  /** 滚动时回调，参数与原生偏移一致 / Fires on scroll with the native offsets */
  onScroll?: (state: ScrollbarScrollState) => void
  /**
   * 拿到实例方法：setScrollTop / setScrollLeft / update 与两个容器节点
   * Exposes the instance methods: setScrollTop / setScrollLeft / update plus both container nodes
   */
  ref?: (instance: ScrollbarInstance) => void
  class?: string
  children?: JSX.Element
}

/** 数字按 px 输出 / Turns numbers into px */
const toCssSize = (value?: number | string) =>
  typeof value === 'number' ? `${value}px` : value

/**
 * 自定义滚动条：隐藏原生滚动条，按内容比例绘制滑块，支持拖动、点击轨道跳转与原生模式。
 * Custom scrollbar: hides the native bars, derives the thumb size from the content ratio and
 * supports dragging, track clicks and a native mode.
 */
export function Scrollbar(props: ScrollbarProps) {
  const [local] = splitProps(props, [
    'height',
    'maxHeight',
    'native',
    'always',
    'minSize',
    'tag',
    'wrapClass',
    'wrapStyle',
    'viewClass',
    'viewStyle',
    'onScroll',
    'ref',
    'class',
    'children',
  ])

  let wrapEl: HTMLElement | undefined
  let viewEl: HTMLElement | undefined

  const [wrapSize, setWrapSize] = createSignal({ width: 0, height: 0 })
  const [viewSize, setViewSize] = createSignal({ width: 0, height: 0 })
  const [scrollTop, setScrollTop] = createSignal(0)
  const [scrollLeft, setScrollLeft] = createSignal(0)

  const measure = () => {
    if (!canUseDOM()) return
    if (wrapEl) setWrapSize({ width: wrapEl.clientWidth, height: wrapEl.clientHeight })
    if (viewEl) setViewSize({ width: viewEl.offsetWidth, height: viewEl.offsetHeight })
  }

  const syncScroll = () => {
    if (!wrapEl) return
    setScrollTop(wrapEl.scrollTop)
    setScrollLeft(wrapEl.scrollLeft)
  }

  const minSize = () => local.minSize ?? 20
  const overflowY = () => viewSize().height - wrapSize().height > 1
  const overflowX = () => viewSize().width - wrapSize().width > 1

  const thumbHeight = () => {
    const track = wrapSize().height
    if (!track || !viewSize().height) return 0
    return Math.min(track, Math.max(minSize(), (track / viewSize().height) * track))
  }

  const thumbWidth = () => {
    const track = wrapSize().width
    if (!track || !viewSize().width) return 0
    return Math.min(track, Math.max(minSize(), (track / viewSize().width) * track))
  }

  const thumbTop = () => {
    const track = wrapSize().height
    const thumb = thumbHeight()
    const scrollable = viewSize().height - track
    if (!track || scrollable <= 0) return 0
    return Math.min(track - thumb, (scrollTop() / scrollable) * (track - thumb))
  }

  const thumbLeft = () => {
    const track = wrapSize().width
    const thumb = thumbWidth()
    const scrollable = viewSize().width - track
    if (!track || scrollable <= 0) return 0
    return Math.min(track - thumb, (scrollLeft() / scrollable) * (track - thumb))
  }

  let stopDrag: (() => void) | undefined

  const startDrag = (axis: 'y' | 'x', event: PointerEvent) => {
    const wrap = wrapEl
    if (!wrap) return
    event.preventDefault()

    const track = axis === 'y' ? wrap.clientHeight : wrap.clientWidth
    const content = axis === 'y' ? (viewEl?.offsetHeight ?? 0) : (viewEl?.offsetWidth ?? 0)
    const thumb = axis === 'y' ? thumbHeight() : thumbWidth()
    if (!track || content <= track) return

    const bar = event.currentTarget as HTMLElement
    const rect = bar.getBoundingClientRect()
    const position = axis === 'y' ? event.clientY - rect.top : event.clientX - rect.left
    const maxThumbOffset = Math.max(1, track - thumb)
    const scrollable = content - track
    const onThumb = (event.target as HTMLElement | null)?.classList.contains('ew-scrollbar__thumb')

    // 点击轨道时先把滑块中心移到指针处，再进入拖动 / Clicking the track centers the thumb before dragging
    if (!onThumb) {
      const next = ((position - thumb / 2) / maxThumbOffset) * scrollable
      if (axis === 'y') wrap.scrollTop = next
      else wrap.scrollLeft = next
      syncScroll()
    }

    const startCoord = axis === 'y' ? event.clientY : event.clientX
    const startOffset = axis === 'y' ? wrap.scrollTop : wrap.scrollLeft
    const scale = scrollable / maxThumbOffset

    const handleMove = (moveEvent: PointerEvent) => {
      const delta = (axis === 'y' ? moveEvent.clientY : moveEvent.clientX) - startCoord
      const next = startOffset + delta * scale
      if (axis === 'y') wrap.scrollTop = next
      else wrap.scrollLeft = next
      syncScroll()
    }

    const handleEnd = () => {
      off(document, 'pointermove', handleMove as EventListener)
      off(document, 'pointerup', handleEnd as EventListener)
      off(document, 'pointercancel', handleEnd as EventListener)
      stopDrag = undefined
    }

    stopDrag?.()
    on(document, 'pointermove', handleMove as EventListener)
    on(document, 'pointerup', handleEnd as EventListener)
    on(document, 'pointercancel', handleEnd as EventListener)
    stopDrag = handleEnd
  }

  const instance: ScrollbarInstance = {
    get wrapRef() {
      return wrapEl
    },
    get viewRef() {
      return viewEl
    },
    setScrollTop: top => {
      if (!wrapEl) return
      wrapEl.scrollTop = top
      syncScroll()
    },
    setScrollLeft: left => {
      if (!wrapEl) return
      wrapEl.scrollLeft = left
      syncScroll()
    },
    update: measure,
  }

  onMount(() => {
    measure()
    if (typeof ResizeObserver !== 'undefined' && wrapEl && viewEl) {
      const observer = new ResizeObserver(measure)
      observer.observe(wrapEl)
      observer.observe(viewEl)
      onCleanup(() => observer.disconnect())
    } else if (canUseDOM()) {
      on(window, 'resize', measure)
      onCleanup(() => off(window, 'resize', measure))
    }
    local.ref?.(instance)
  })

  onCleanup(() => stopDrag?.())

  const handleScroll = () => {
    if (!wrapEl) return
    syncScroll()
    local.onScroll?.({ scrollTop: wrapEl.scrollTop, scrollLeft: wrapEl.scrollLeft })
  }

  return (
    <Dynamic
      component={local.tag ?? 'div'}
      class={cn(
        'ew-scrollbar',
        local.native && 'ew-scrollbar--native',
        local.always && 'ew-scrollbar--always',
        local.class,
      )}
      style={{ height: toCssSize(local.height), 'max-height': toCssSize(local.maxHeight) }}
    >
      <div
        ref={element => {
          wrapEl = element
        }}
        class={cn('ew-scrollbar__wrap', local.wrapClass)}
        style={local.wrapStyle}
        onScroll={handleScroll}
      >
        <div
          ref={element => {
            viewEl = element
          }}
          class={cn('ew-scrollbar__view', local.viewClass)}
          style={local.viewStyle}
        >
          {local.children}
        </div>
      </div>

      <Show when={!local.native}>
        <div
          class="ew-scrollbar__bar ew-scrollbar__bar--vertical"
          classList={{ 'ew-scrollbar__bar--visible': overflowY() }}
          onPointerDown={event => startDrag('y', event)}
        >
          <div
            class="ew-scrollbar__thumb"
            style={{
              height: `${thumbHeight()}px`,
              transform: `translateY(${thumbTop()}px)`,
            }}
          />
        </div>
        <div
          class="ew-scrollbar__bar ew-scrollbar__bar--horizontal"
          classList={{ 'ew-scrollbar__bar--visible': overflowX() }}
          onPointerDown={event => startDrag('x', event)}
        >
          <div
            class="ew-scrollbar__thumb"
            style={{
              width: `${thumbWidth()}px`,
              transform: `translateX(${thumbLeft()}px)`,
            }}
          />
        </div>
      </Show>
    </Dynamic>
  )
}