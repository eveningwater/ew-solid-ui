import { splitProps, type JSX } from 'solid-js'
import { cn } from './utils/cn'

export interface MarqueeProps {
  /** 内容工厂：组件会调用两次渲染出首尾相接的两份 */
  content: () => JSX.Element
  /** 滚动一圈的时长（秒），默认 18 */
  duration?: number
  /** 反向滚动 */
  reverse?: boolean
  /** 悬停暂停，默认 true */
  pauseOnHover?: boolean
  /** 两份内容之间的间距（px），默认 32 */
  gap?: number
  class?: string
}

/** 跑马灯：内容复制两份 + 位移 50%，实现真正无缝的首尾衔接 */
export function Marquee(props: MarqueeProps) {
  const [local] = splitProps(props, [
    'content',
    'duration',
    'reverse',
    'pauseOnHover',
    'gap',
    'class',
  ])

  return (
    <div
      class={cn(
        'ew-marquee',
        local.reverse && 'ew-marquee--reverse',
        local.pauseOnHover !== false && 'ew-marquee--pausable',
        local.class,
      )}
      style={{
        '--ew-marquee-duration': `${local.duration ?? 18}s`,
        '--ew-marquee-gap': `${local.gap ?? 32}px`,
      }}
    >
      <div class="ew-marquee__track">
        <div class="ew-marquee__group">{local.content()}</div>
        <div class="ew-marquee__group" aria-hidden="true">
          {local.content()}
        </div>
      </div>
    </div>
  )
}
