import { For, Show, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface KbdProps {
  /** 组合键列表：每个键一个键帽，中间插入 separator / Key combination: one cap per key with `separator` in between */
  keys?: (string | number)[]
  /** 组合键分隔符，默认 + / Separator for combinations, defaults to + */
  separator?: string
  /** 尺寸，默认 md / Size, defaults to md */
  size?: 'sm' | 'md'
  /** 可访问名称；组合键读屏不直观时建议传入 / Accessible name, recommended when the keys do not read naturally */
  'aria-label'?: string
  class?: string
  children?: JSX.Element
}

/**
 * 按键芯片：等宽字体、按键阴影与组合键分隔符，用原生 <kbd> 承载语义。
 * Keycap chip: monospace type, key shadow and a combo separator, built on the native <kbd> element.
 * 单个按键直接渲染 <kbd>；组合键渲染 role="group" 容器，并默认用 " + " 作为可访问名称。
 * A single key renders a bare <kbd>; a combination renders a role="group" wrapper named with " + " by default.
 */
export function Kbd(props: KbdProps) {
  const [local] = splitProps(props, ['keys', 'separator', 'size', 'aria-label', 'class', 'children'])
  const separator = () => local.separator ?? '+'
  const ariaLabel = () =>
    local['aria-label'] ?? local.keys?.join(` ${separator()} `)

  return (
    <Show
      when={local.keys?.length}
      fallback={
        <kbd
          class={cn('ew-kbd__key', local.size === 'sm' && 'ew-kbd__key--sm', local.class)}
          aria-label={local['aria-label']}
        >
          {local.children}
        </kbd>
      }
    >
      <span
        class={cn('ew-kbd', local.size === 'sm' && 'ew-kbd--sm', local.class)}
        role="group"
        aria-label={ariaLabel()}
      >
        <For each={local.keys}>
          {(key, index) => (
            <>
              <kbd class="ew-kbd__key">{key}</kbd>
              <Show when={index() < local.keys!.length - 1}>
                <span class="ew-kbd__sep" aria-hidden="true">
                  {separator()}
                </span>
              </Show>
            </>
          )}
        </For>
      </span>
    </Show>
  )
}