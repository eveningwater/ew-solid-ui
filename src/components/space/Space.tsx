import { For, children, createMemo, splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export interface SpaceProps {
  direction?: 'horizontal' | 'vertical'
  /** 间距：预设或像素值 / Spacing: a preset or a pixel value */
  size?: 'sm' | 'md' | 'lg' | number
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
  wrap?: boolean
  /** 相邻子项之间插入的分隔内容 / Separator content inserted between adjacent children */
  split?: JSX.Element
  class?: string
  children?: JSX.Element
}

const SIZES = { sm: 'var(--ew-space-2)', md: 'var(--ew-space-3)', lg: 'var(--ew-space-5)' }

const ALIGN = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
  stretch: 'stretch',
}

/** 间距排列：flex + gap，支持方向、换行与自定义分隔符 / Spacing layout: flex + gap with direction, wrapping and custom separators */
export function Space(props: SpaceProps) {
  const [local] = splitProps(props, ['direction', 'size', 'align', 'wrap', 'split', 'class', 'children'])
  const items = children(() => local.children)

  const list = createMemo(() => {
    const nodes = items.toArray()
    if (!local.split) return nodes
    return nodes.flatMap((node, index) => (index < nodes.length - 1 ? [node, local.split] : [node]))
  })

  const gap = () => {
    const size = local.size ?? 'md'
    return isNumber(size) ? `${size}px` : SIZES[size]
  }

  return (
    <div
      class={cn(
        'ew-space',
        local.direction === 'vertical' && 'ew-space--vertical',
        local.wrap && 'ew-space--wrap',
        local.class,
      )}
      style={{
        gap: gap(),
        'align-items': ALIGN[local.align ?? (local.direction === 'vertical' ? 'stretch' : 'center')],
      }}
    >
      <For each={list()}>
        {node => (
          <div class="ew-space__item">
            {node === local.split ? <span class="ew-space__split">{node}</span> : node}
          </div>
        )}
      </For>
    </div>
  )
}
