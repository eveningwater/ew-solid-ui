import { For, splitProps, type JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { brandIconPaths, iconPaths, type IconName } from './icons'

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

/** 品牌图标是实心标志，渲染方式与描边图标不同 */
const isBrandIcon = (name: IconName): name is keyof typeof brandIconPaths =>
  name in brandIconPaths

const resolvePaths = (name: IconName): readonly string[] =>
  isBrandIcon(name) ? brandIconPaths[name] : iconPaths[name as keyof typeof iconPaths]

/** 内置图标：描边图标默认裁到 1.75 线宽，品牌图标按实心填充渲染 */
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
  const brand = () => isBrandIcon(local.name)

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
      fill={brand() ? 'currentColor' : 'none'}
      stroke={brand() ? 'none' : 'currentColor'}
      stroke-width={brand() ? undefined : (local.strokeWidth ?? 1.75)}
      stroke-linecap="round"
      stroke-linejoin="round"
      style={{ color: local.color, ...(local.style ?? {}) }}
      role={local.ariaLabel ? 'img' : undefined}
      aria-label={local.ariaLabel}
      aria-hidden={local.ariaLabel ? undefined : 'true'}
    >
      <For each={resolvePaths(local.name)}>{d => <path d={d} />}</For>
    </svg>
  )
}

export { brandIconPaths, iconPaths }
export type { BrandIconName, IconName } from './icons'
