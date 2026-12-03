import { For, splitProps, type JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import {
  brandIconPaths,
  iconPaths,
  illustrationPaths,
  picturePaths,
  type IconName,
  type IconPart,
  type IconShapeStyle,
  type IllustrationName,
  type PictureName,
} from './icons'

export type { IconPart } from './icons'

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | number

export interface IconProps {
  /** 图标名，见 IconName / Icon name; see IconName */
  name: IconName
  /** 预设尺寸或像素值，默认 md（20px）；多色插画缺省取注册表 defaultSize / Preset size or pixel value; pictures fall back to their registered defaultSize */
  size?: IconSize
  /** 图标颜色，默认继承 currentColor / Icon color; inherits currentColor by default */
  color?: string
  /** 线宽，默认 1.75 / Stroke width; defaults to 1.75 */
  strokeWidth?: number
  /** 提供后作为可访问名称；不提供时对读屏隐藏 / Used as the accessible name when provided; hidden from screen readers otherwise */
  ariaLabel?: string
  /** loading 图标转圈 / Spin the loading icon */
  spin?: boolean
  /** 覆盖默认视口；多色插画缺省取注册表 viewBox / Overrides the default viewBox; pictures fall back to their registered viewBox */
  viewBox?: string
  class?: string
  style?: JSX.CSSProperties
}

/** 预设尺寸到像素的映射 / Maps preset sizes to pixels */
const sizeMap: Record<string, number> = { xs: 14, sm: 16, md: 20, lg: 24 }

/** 品牌图标是实心标志，渲染方式与描边图标不同 / Brand icons are solid marks and render differently from stroked icons */
const isBrandIcon = (name: IconName): name is keyof typeof brandIconPaths =>
  name in brandIconPaths

/** 装饰插画是多图形、多颜色的，单独存放，不计入图标总数 / Decorative illustrations are multi-shape and multi-color, stored separately and excluded from the icon count */
const isIllustration = (name: IconName): name is IllustrationName => name in illustrationPaths

/** 多色插画自带坐标系与默认尺寸，根节点不参与着色 / Multi-color pictures bring their own viewBox and default size, and the root does not tint them */
const isPicture = (name: IconName): name is PictureName => name in picturePaths

const resolveSize = (name: IconName, size: IconSize | undefined) =>
  isNumber(size)
    ? size
    : size
      ? (sizeMap[size] ?? 20)
      : isPicture(name)
        ? (picturePaths[name].defaultSize ?? 20)
        : 20

const resolveViewBox = (name: IconName, override: string | undefined) =>
  override ?? (isPicture(name) ? picturePaths[name].viewBox : '0 0 24 24')

const resolvePaths = (name: IconName): readonly IconPart[] =>
  isBrandIcon(name)
    ? brandIconPaths[name]
    : isPicture(name)
      ? picturePaths[name].parts
      : isIllustration(name)
        ? illustrationPaths[name]
        : iconPaths[name as keyof typeof iconPaths]

/** 把节点上的可选样式转成 SVG 呈现属性；未设置的字段不写 DOM / Turns optional part styles into SVG presentation attributes; unset fields are left out of the DOM */
const shapeAttrs = (part: IconShapeStyle) => ({
  fill: part.fill,
  stroke: part.stroke,
  'stroke-width': part.strokeWidth,
  transform: part.transform,
  opacity: part.opacity,
  'stroke-linecap': part.strokeLinecap,
  'stroke-linejoin': part.strokeLinejoin,
})

/** 递归渲染图标节点；字符串与旧版 { d } 对象都按 path 处理 / Recursively render icon nodes; strings and legacy { d } objects are both treated as paths */
const renderPart = (part: IconPart): JSX.Element => {
  if (isString(part)) return <path d={part} />
  if (!('tag' in part)) {
    return (
      <path
        d={part.d}
        class={part.className}
        pathLength={part.pathLength}
        {...shapeAttrs(part)}
      />
    )
  }

  switch (part.tag) {
    case 'g':
      return (
        <g class={part.className} {...shapeAttrs(part)}>
          <For each={part.children}>{child => renderPart(child)}</For>
        </g>
      )
    case 'path':
      return (
        <path
          d={part.d}
          class={part.className}
          pathLength={part.pathLength}
          {...shapeAttrs(part)}
        />
      )
    case 'rect':
      return (
        <rect
          x={part.x}
          y={part.y}
          width={part.width}
          height={part.height}
          rx={part.rx}
          class={part.className}
          {...shapeAttrs(part)}
        />
      )
    case 'line':
      return (
        <line
          x1={part.x1}
          y1={part.y1}
          x2={part.x2}
          y2={part.y2}
          class={part.className}
          {...shapeAttrs(part)}
        />
      )
    case 'circle':
      return (
        <circle cx={part.cx} cy={part.cy} r={part.r} class={part.className} {...shapeAttrs(part)} />
      )
    case 'polyline':
      return <polyline points={part.points} class={part.className} {...shapeAttrs(part)} />
    default:
      return null
  }
}

/** 内置图标：描边图标默认裁到 1.75 线宽，品牌图标按实心填充渲染 / Built-in icon: stroked icons default to a 1.75 stroke width, brand icons render as solid fills */
export function Icon(props: IconProps) {
  const [local] = splitProps(props, [
    'name',
    'size',
    'color',
    'strokeWidth',
    'ariaLabel',
    'spin',
    'viewBox',
    'class',
    'style',
  ])

  const px = () => resolveSize(local.name, local.size)
  const brand = () => isBrandIcon(local.name)
  const picture = () => isPicture(local.name)
  const viewBox = () => resolveViewBox(local.name, local.viewBox)
  /** 按 viewBox 原始宽高比输出宽度，避免宽幅图形被当成正方形 / Keep the viewBox ratio so wide graphics are not sized as squares */
  const widthPx = () => {
    const parts = viewBox().split(/[\s,]+/).filter(Boolean).map(Number)
    const ratio = parts.length === 4 && parts[2] > 0 && parts[3] > 0 ? parts[2] / parts[3] : 1
    return Math.round(px() * ratio)
  }

  return (
    <svg
      class={cn(
        'ew-icon',
        `ew-icon--${isString(local.size) ? local.size : 'custom'}`,
        local.spin && 'ew-icon--spin',
        local.class,
      )}
      width={widthPx()}
      height={px()}
      viewBox={viewBox()}
      fill={brand() ? 'currentColor' : 'none'}
      stroke={brand() || picture() ? 'none' : 'currentColor'}
      stroke-width={brand() || picture() ? undefined : (local.strokeWidth ?? 1.75)}
      stroke-linecap="round"
      stroke-linejoin="round"
      style={{ color: local.color, ...(local.style ?? {}) }}
      role={local.ariaLabel ? 'img' : undefined}
      aria-label={local.ariaLabel}
      aria-hidden={local.ariaLabel ? undefined : 'true'}
    >
      <For each={resolvePaths(local.name)}>{part => renderPart(part)}</For>
    </svg>
  )
}

export { brandIconPaths, iconPaths, illustrationPaths, picturePaths }
export type {
  BrandIconName,
  IconName,
  IconShapeStyle,
  IllustrationName,
  PictureEntry,
  PictureName,
} from './icons'
