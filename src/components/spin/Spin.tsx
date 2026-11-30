import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface SpinProps {
  /** 是否加载中，默认 true；包裹内容时作为遮罩 */
  spinning?: boolean
  size?: 'sm' | 'md' | 'lg'
  tip?: string
  class?: string
  children?: JSX.Element
}

/** 加载中：独立指示器，或包裹内容时的半透明遮罩 */
export function Spin(props: SpinProps) {
  const [local] = splitProps(props, ['spinning', 'size', 'tip', 'class', 'children'])
  const spinning = () => local.spinning !== false
  const sizeClass = () => (local.size && local.size !== 'md' ? `ew-spin--${local.size}` : undefined)

  const indicator = (
    <div class={cn('ew-spin', sizeClass())} role="status" aria-live="polite">
      <span class="ew-spin__indicator" />
      <Show when={local.tip}>
        <span class="ew-spin__tip">{local.tip}</span>
      </Show>
    </div>
  )

  return (
    <Show when={local.children} fallback={<Show when={spinning()}>{indicator}</Show>}>
      <div class={cn('ew-spin__wrapper', local.class)}>
        {local.children}
        <Show when={spinning()}>
          <div class="ew-spin__mask">{indicator}</div>
        </Show>
      </div>
    </Show>
  )
}
