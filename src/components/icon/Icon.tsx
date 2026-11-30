import { For, splitProps, type JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { iconPaths, type IconName } from './icons'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | number

export interface IconProps {
  /** 图标名，见 IconName */
  name: IconName
  /** 预设尺寸或像素值，默认 md（20px） */
  size?: IconSize
  /** 图标颜色，默认继承 currentColor */
  color?: string
  /** 线宽，默认 1.75 */
  strokeWidth?: number
  /** 提供后作为可访问名称；不提供时对读屏隐藏 */
  ariaLabel?: string
  /** loading 图标转圈 */
  spin?: boolean
  class?: string
  style?: JSX.CSSProperties
}

/** 预设尺寸到像素的映射 */
const sizeMap: Record<string, number> = { xs: 14, sm: 16, md: 20, lg: 24 }

const resolveSize = (size: IconSize | undefined) =>
  isNumber(size) ? size : (sizeMap[size ?? 'md'] ?? 20)

/** 内置描边图标：颜色跟随 currentColor，尺寸随 size，默认可被读屏忽略 */
export function Icon(props: IconProps) {
  const [local] = splitProps(props, [
    'name',
    'size',
    'color',
    'strokeWidth',
    'ariaLabel',
    'spin',
    'class',
    'style',
  ])

  const px = () => resolveSize(local.size)

  return (
    <svg
      class={cn(
        'ew-icon',
        `ew-icon--${isString(local.size) ? local.size : 'custom'}`,
        local.spin && 'ew-icon--spin',
        local.class,
      )}
      width={px()}
      height={px()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={local.strokeWidth ?? 1.75}
      stroke-linecap="round"
      stroke-linejoin="round"
      style={{ color: local.color, ...(local.style ?? {}) }}
      role={local.ariaLabel ? 'img' : undefined}
      aria-label={local.ariaLabel}
      aria-hidden={local.ariaLabel ? undefined : 'true'}
    >
      <For each={iconPaths[local.name] as readonly string[]}>{d => <path d={d} />}</For>
    </svg>
  )
}

export { iconPaths }
export type { IconName }
