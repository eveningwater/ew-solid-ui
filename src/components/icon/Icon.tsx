import { For, splitProps, type JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { devWarn } from '../../utils/logger'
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
  /** 图标名，见 IconName；与 paths 二选一，paths 优先 / Icon name; use either name or paths, paths wins */
  name?: IconName | (string & {})
  /**
   * 自定义图形节点（路径字符串或带 tag 的形状），优先级高于 name 与注册表；
   * 业务图标无需改注册表即可直接渲染。
   * Custom shape nodes (path strings or tagged shapes); takes precedence over name and the
   * registry so product icons render without touching the built-in one.
   */
  paths?: readonly IconPart[]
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

/**
 * 运行期注册自定义图标：注册后可直接用 `<Icon name="bird" />`，适合多组件共享的业务图标。
 * 注册表只存在于当前页面生命周期，不写入构建产物。
 * Registers a custom icon at runtime so `<Icon name="bird" />` works, which suits product
 * icons shared across components. The registry lives for the page lifetime only.
 */
const customIconPaths = new Map<string, readonly IconPart[]>()

export function registerIcon(name: string, paths: readonly IconPart[]): void {
  customIconPaths.set(name, paths)
}

export function unregisterIcon(name: string): void {
  customIconPaths.delete(name)
}

/** 预设尺寸到像素的映射 / Maps preset sizes to pixels */
const sizeMap: Record<string, number> = { xs: 14, sm: 16, md: 20, lg: 24 }

/** 品牌图标是实心标志，渲染方式与描边图标不同 / Brand icons are solid marks and render differently from stroked icons */
const isBrandIcon = (name: string): name is keyof typeof brandIconPaths =>
  name in brandIconPaths

/** 装饰插画是多图形、多颜色的，单独存放，不计入图标总数 / Decorative illustrations are multi-shape and multi-color, stored separately and excluded from the icon count */
const isIllustration = (name: string): name is IllustrationName => name in illustrationPaths

/** 多色插画自带坐标系与默认尺寸，根节点不参与着色 / Multi-color pictures bring their own viewBox and default size, and the root does not tint them */
const isPicture = (name: string): name is PictureName => name in picturePaths

/** 是否走内置注册表（自定义 paths 与运行期注册的图标都不算）/ Whether the name comes from the built-in registry */
const fromRegistry = (name: string | undefined, paths: readonly IconPart[] | undefined) =>
  Boolean(name) && paths === undefined && !customIconPaths.has(name!)

const resolveSize = (
  name: string | undefined,
  size: IconSize | undefined,
  paths: readonly IconPart[] | undefined,
) =>
  isNumber(size)
    ? size
    : size
      ? (sizeMap[size] ?? 20)
      : fromRegistry(name, paths) && isPicture(name!)
        ? (picturePaths[name as PictureName].defaultSize ?? 20)
        : 20

const resolveViewBox = (
  name: string | undefined,
  override: string | undefined,
  paths: readonly IconPart[] | undefined,
) =>
  override ??
  (fromRegistry(name, paths) && isPicture(name!) ? picturePaths[name as PictureName].viewBox : '0 0 24 24')

/** 未知图标名只提示一次，避免列表渲染把控制台刷满 / Warn once per unknown name so long lists stay readable */
const warnedUnknownIcons = new Set<string>()

const resolvePaths = (
  name: string | undefined,
  paths: readonly IconPart[] | undefined,
): readonly IconPart[] => {
  if (paths) return paths
  if (!name) return []
  const registered = customIconPaths.get(name)
  if (registered) return registered
  if (isBrandIcon(name)) return brandIconPaths[name]
  if (isPicture(name)) return picturePaths[name].parts
  if (isIllustration(name)) return illustrationPaths[name]
  const preset = iconPaths[name as keyof typeof iconPaths]
  // name 收 string，拼错时 TS 不会拦，运行时又只是一片空白，只能在开发期提示
  // name accepts any string, so a typo compiles and silently renders nothing; warn in development
  if (!preset && !warnedUnknownIcons.has(name)) {
    warnedUnknownIcons.add(name)
    devWarn(
      `Icon: "${name}" is not a built-in icon and renders nothing. Check the spelling, or register it with registerIcon().`,
    )
  }
  return preset ?? []
}

/** 把节点上的可选样式转成 SVG 呈现属性；未设置的字段不写 DOM / Turns optional part styles into SVG presentation attributes; unset fields are left out of the DOM */
const shapeAttrs = (part: IconShapeStyle) => ({
  fill: part.fill,
  stroke: part.stroke,
  'stroke-width': part.strokeWidth,
  transform: part.transform,
  opacity: part.opacity,
  'stroke-linecap': part.strokeLinecap,
  'stroke-linejoin': part.strokeLinejoin,
  'fill-rule': part.fillRule,
  'clip-rule': part.clipRule,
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
    'paths',
    'size',
    'color',
    'strokeWidth',
    'ariaLabel',
    'spin',
    'viewBox',
    'class',
    'style',
  ])

  const px = () => resolveSize(local.name, local.size, local.paths)
  const registered = () => fromRegistry(local.name, local.paths)
  const brand = () => registered() && isBrandIcon(local.name!)
  const picture = () => registered() && isPicture(local.name!)
  const viewBox = () => resolveViewBox(local.name, local.viewBox, local.paths)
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
      <For each={resolvePaths(local.name, local.paths)}>{part => renderPart(part)}</For>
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
