/**
 * 内置图标：24×24 描边图标，主要用 path 描述，零运行时依赖。
 * Built-in icons: 24×24 stroked icons described mostly by paths, with zero runtime dependencies.
 * 需要新增图标时在这里补一条，Icon 组件会自动支持；
 * To add an icon, add an entry here and the Icon component picks it up automatically.
 * 同时按分组注释标注新增版本（如「0.0.5 新增」），并在 README 图标表同步标记。
 * Also mark the release in the group comment (e.g. "added in 0.0.5") and update the README icon table.
 */
/**
 * 图形节点通用样式（0.0.9 新增）：全部可选，不传则继承根节点。
 * Shared shape style (added in 0.0.9): every field is optional and falls back to the root node.
 * 注意：CSS 类优先级高于 SVG 呈现属性，className 与 fill / stroke 不要混用。
 * Note: CSS classes beat SVG presentation attributes, so do not mix className with fill / stroke.
 */
export interface IconShapeStyle {
  /** 填充色，支持任意 CSS 颜色（含 var() / color-mix()） / Fill color, any CSS color including var() / color-mix() */
  fill?: string
  /** 描边色 / Stroke color */
  stroke?: string
  /** 描边宽度 / Stroke width */
  strokeWidth?: number
  /** SVG transform，例如 'rotate(-22.7338 0 17.0742)' / SVG transform, e.g. 'rotate(-22.7338 0 17.0742)' */
  transform?: string
  /** 不透明度 / Opacity */
  opacity?: number
  /** 线帽 / Stroke line cap */
  strokeLinecap?: 'butt' | 'round' | 'square'
  /** 线接 / Stroke line join */
  strokeLinejoin?: 'miter' | 'round' | 'bevel'
  /** 填充规则，evenodd 可做镂空 / Fill rule; evenodd punches holes in the shape */
  fillRule?: 'nonzero' | 'evenodd'
  /** 裁剪规则，配合 fillRule 处理自相交路径 / Clip rule, paired with fillRule for self-intersecting paths */
  clipRule?: 'nonzero' | 'evenodd'
}

/** 单条路径（兼容旧写法，可带 class 与 pathLength） / A single path (legacy form, optionally with class and pathLength) */
export interface IconPathPart extends IconShapeStyle {
  d: string
  className?: string
  pathLength?: number
}

/** 图标内的一个节点：字符串路径、旧版路径对象，或带 tag 的图形 / 分组 / One node inside an icon: a path string, a legacy path object, or a tagged shape or group */
export type IconPart =
  | string
  | IconPathPart
  | ({ tag: 'path'; d: string; className?: string; pathLength?: number } & IconShapeStyle)
  | ({
      tag: 'rect'
      x: number
      y: number
      width: number
      height: number
      rx?: number
      className?: string
    } & IconShapeStyle)
  | ({ tag: 'line'; x1: number; y1: number; x2: number; y2: number; className?: string } & IconShapeStyle)
  | ({ tag: 'circle'; cx: number; cy: number; r: number; className?: string } & IconShapeStyle)
  | ({ tag: 'polyline'; points: string; className?: string } & IconShapeStyle)
  | ({ tag: 'g'; className?: string; children: readonly IconPart[] } & IconShapeStyle)

/** 环形进度的整圆路径：从 3 点钟方向顺时针闭合，与 SVG circle 的起点和方向一致 / Full-circle path for ring progress: starts at 3 o'clock and closes clockwise, matching the SVG circle's origin and direction */
const progressRingPath = 'M96 50a46 46 0 1 1-92 0a46 46 0 1 1 92 0'

export const iconPaths = {
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 13l4 4L19 7'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-up': ['M6 15l6-6 6 6'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  'arrow-up': ['M12 19V5', 'M6 11l6-6 6 6'],
  'arrow-down': ['M12 5v14', 'M6 13l6 6 6-6'],
  'arrow-left': ['M19 12H5', 'M11 6l-6 6 6 6'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  search: [
    'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13',
    'M15.5 15.5L21 21',
  ],
  calendar: [
    'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z',
    'M8 3v4',
    'M16 3v4',
    'M4 10h16',
  ],
  clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 7.5V12l3 2'],
  edit: ['M4 20h4L20 8l-4-4L4 16z', 'M13 7l4 4'],
  trash: [
    'M4 7h16',
    'M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
    'M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7',
    'M10 11v6',
    'M14 11v6',
  ],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  upload: [
    'M12 16V4',
    'M7 9l5-5 5 5',
    'M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16',
  ],
  download: [
    'M12 4v12',
    'M7 11l5 5 5-5',
    'M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16',
  ],
  image: [
    'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z',
    'M4 16l4.5-4.5a2 2 0 0 1 2.8 0L20 20',
    'M14.5 10.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3',
  ],
  /** 空状态插图：图片占位，Empty 组件的默认插图 / Empty-state illustration: an image placeholder used as Empty's default illustration */
  empty: [
    'M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z',
    'M3 16.5l4-3.5 3 2.5 3.5-3.5 7.5 6',
    'M9 9.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3',
  ],
  link: [
    'M9.5 14.5l5-5',
    'M11 6.5l1-1a4 4 0 0 1 5.7 5.7l-1 1',
    'M13 17.5l-1 1a4 4 0 0 1-5.7-5.7l1-1',
  ],
  'external-link': [
    'M14 4h6v6',
    'M20 4l-9 9',
    'M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10',
  ],
  refresh: ['M20 12a8 8 0 1 1-2.4-5.7', 'M20 4v4h-4'],
  copy: [
    'M8 8V5.5A1.5 1.5 0 0 1 9.5 4h9A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H16',
    'M4 9.5A1.5 1.5 0 0 1 5.5 8h9A1.5 1.5 0 0 1 16 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 18.5z',
  ],
  eye: [
    'M2.5 12S6 5.5 12 5.5S21.5 12 21.5 12S18 18.5 12 18.5S2.5 12 2.5 12z',
    'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',
  ],
  'eye-off': [
    'M3 3l18 18',
    'M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.6 3.4',
    'M6.4 7.6A17.6 17.6 0 0 0 2.5 12S6 18 12 18a9.6 9.6 0 0 0 3.6-.7',
    'M9.9 9.9a3 3 0 0 0 4.2 4.2',
  ],
  loading: ['M12 3a9 9 0 0 1 9 9'],
  success: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M8 12.5l2.5 2.5L16 9.5'],
  warning: [
    'M10.3 4.9a2 2 0 0 1 3.4 0l7.2 12.6a2 2 0 0 1-1.7 3H4.8a2 2 0 0 1-1.7-3z',
    'M12 9v4.5',
    'M12 17h.01',
  ],
  error: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
    'M9 9l6 6',
    'M15 9l-6 6',
  ],
  info: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 11v5', 'M12 8h.01'],
  sun: [
    'M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9',
    'M12 2v2',
    'M12 20v2',
    'M4.9 4.9l1.4 1.4',
    'M17.7 17.7l1.4 1.4',
    'M2 12h2',
    'M20 12h2',
    'M4.9 19.1l1.4-1.4',
    'M17.7 6.3l1.4-1.4',
  ],
  moon: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
  stop: ['M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z'],
  attach: [
    'M20.5 11.1l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.8 1.8 0 0 1-2.5-2.5l7.8-7.8',
  ],
  mic: [
    'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z',
    'M5.5 11.5a6.5 6.5 0 0 0 13 0',
    'M12 18v3',
  ],
  more: ['M5.5 12h.01', 'M12 12h.01', 'M18.5 12h.01'],
  user: ['M12 11.5a3.75 3.75 0 1 0 0-7.5a3.75 3.75 0 0 0 0 7.5', 'M4.5 20c0-3.3 3.4-5.5 7.5-5.5s7.5 2.2 7.5 5.5'],
  robot: [
    'M7.5 7h9A2.5 2.5 0 0 1 19 9.5v6A2.5 2.5 0 0 1 16.5 18h-9A2.5 2.5 0 0 1 5 15.5v-6A2.5 2.5 0 0 1 7.5 7z',
    'M12 3v4',
    'M9.5 12h.01',
    'M14.5 12h.01',
    'M9.5 15h5',
  ],
  spark: [
    'M12 3.5l1.9 4.6L18.5 10l-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z',
    'M18.5 16.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z',
  ],
  chart: ['M4 20h16', 'M7.5 17v-5', 'M12 17V7', 'M16.5 17v-8'],

  /* ---------- 取色 / 调色（覆盖 ew-color-picker 的交互语义） / Color picking (mirrors ew-color-picker's interaction semantics) ---------- */
  eyedropper: [
    'M15.5 3.5a2.8 2.8 0 0 1 4 4L9 18l-4 1 1-4z',
    'M13.5 5.5l5 5',
  ],
  palette: [
    'M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-1.5-1.5-1.8-1.5-3.2 0-.9.7-1.6 1.7-1.6H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z',
    'M7.5 10h.01',
    'M10 7h.01',
    'M14 7h.01',
    'M16.5 10h.01',
  ],
  droplet: ['M12 3.5s5.5 6 5.5 10a5.5 5.5 0 0 1-11 0c0-4 5.5-10 5.5-10z'],
  contrast: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 3v18'],
  swap: ['M4 8h13', 'M14 5l3 3-3 3', 'M20 16H7', 'M10 13l-3 3 3 3'],

  /* ---------- 反馈 / 消息（覆盖 ew-message 的提示语义） / Feedback & messaging (mirrors ew-message's hint semantics) ---------- */
  bell: [
    'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z',
    'M9.5 18.5a2.5 2.5 0 0 0 5 0',
  ],
  message: [
    'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v8A1.5 1.5 0 0 1 18.5 16H10l-6 4.5z',
  ],
  volume: [
    'M4 10v4h3l4 3.5v-11L7 10z',
    'M15 9.5a3.5 3.5 0 0 1 0 5',
    'M17.5 7a7 7 0 0 1 0 10',
  ],

  /* ---------- 常用操作 / Common actions ---------- */
  home: [
    'M4 10.5L12 4l8 6.5',
    'M6 9.5V19a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1V9.5',
  ],
  folder: [
    'M4 7.5A1.5 1.5 0 0 1 5.5 6h4l2 2.5h7A1.5 1.5 0 0 1 20 10v7.5A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z',
  ],
  file: [
    'M6 4.5A1.5 1.5 0 0 1 7.5 3h6L19 8.5v11A1.5 1.5 0 0 1 17.5 21h-10A1.5 1.5 0 0 1 6 19.5z',
    'M13.5 3v6H19',
  ],
  settings: [
    'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',
    'M19.4 13.5l1.6.9-2 3.5-1.7-.9a7.6 7.6 0 0 1-1.9 1.1l-.3 1.9h-4l-.3-1.9a7.6 7.6 0 0 1-1.9-1.1l-1.7.9-2-3.5 1.6-.9a7.7 7.7 0 0 1 0-2l-1.6-.9 2-3.5 1.7.9a7.6 7.6 0 0 1 1.9-1.1l.3-1.9h4l.3 1.9a7.6 7.6 0 0 1 1.9 1.1l1.7-.9 2 3.5-1.6.9a7.7 7.7 0 0 1 0 2z',
  ],
  filter: ['M4 5h16l-6.5 7.5V20l-3-2v-5.5z'],
  sort: ['M8 5v14', 'M5 8l3-3 3 3', 'M16 19V5', 'M13 16l3 3 3-3'],
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  list: [
    'M9 6h11',
    'M9 12h11',
    'M9 18h11',
    'M4.5 6h.01',
    'M4.5 12h.01',
    'M4.5 18h.01',
  ],
  layers: [
    'M12 3l8 4.5-8 4.5-8-4.5z',
    'M4 12l8 4.5 8-4.5',
    'M4 16.5l8 4.5 8-4.5',
  ],
  maximize: [
    'M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9',
    'M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9',
    'M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15',
    'M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15',
  ],
  minimize: [
    'M9 4v3.5A1.5 1.5 0 0 1 7.5 9H4',
    'M20 9h-3.5A1.5 1.5 0 0 1 15 7.5V4',
    'M15 20v-3.5a1.5 1.5 0 0 1 1.5-1.5H20',
    'M4 15h3.5A1.5 1.5 0 0 1 9 16.5V20',
  ],
  'zoom-in': [
    'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13',
    'M15.5 15.5L21 21',
    'M10.5 7.5v6',
    'M7.5 10.5h6',
  ],
  'zoom-out': [
    'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13',
    'M15.5 15.5L21 21',
    'M7.5 10.5h6',
  ],
  pin: ['M9 3h6l-1 5 3 3v2H7v-2l3-3z', 'M12 13v8'],
  star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z'],
  heart: ['M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20z'],
  bookmark: ['M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.5L6 21z'],
  flag: ['M6 3v18', 'M6 4h11l-2 3.5L17 11H6'],
  tag: [
    'M4 5.5A1.5 1.5 0 0 1 5.5 4H11l9 9-6.5 6.5L4 10z',
    'M8 8h.01',
  ],
  shield: ['M12 3l7 2.5v5.5c0 4.5-3 7.5-7 9.5-4-2-7-5-7-9.5V5.5z'],
  lock: [
    'M6 10.5A1.5 1.5 0 0 1 7.5 9h9A1.5 1.5 0 0 1 18 10.5v8A1.5 1.5 0 0 1 16.5 20h-9A1.5 1.5 0 0 1 6 18.5z',
    'M8.5 9V7a3.5 3.5 0 0 1 7 0v2',
    'M12 13v3',
  ],
  mail: [
    'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z',
    'M4.5 6.5L12 12.5l7.5-6',
  ],
  globe: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
    'M3.5 12h17',
    'M12 3c2.5 2.4 3.8 5.4 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3z',
  ],
  'map-pin': [
    'M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z',
    'M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
  ],
  cloud: ['M7 18.5A4.5 4.5 0 0 1 6.6 9.6a6 6 0 0 1 11.5 1.6A3.7 3.7 0 0 1 17.5 18.5z'],
  database: [
    'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z',
    'M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6',
    'M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  ],
  code: ['M9 7l-5 5 5 5', 'M15 7l5 5-5 5'],
  terminal: [
    'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    'M7 9l3 3-3 3',
    'M13 15h4',
  ],
  bug: [
    'M9 6a3 3 0 1 1 6 0',
    'M8 9h8a3 3 0 0 1 3 3v3a7 7 0 0 1-14 0v-3a3 3 0 0 1 3-3z',
    'M3 13h2',
    'M19 13h2',
    'M4.5 7.5l2 2',
    'M19.5 7.5l-2 2',
    'M4.5 18.5l2-2',
    'M19.5 18.5l-2-2',
    'M12 12v6',
  ],

  /* ---------- 数据 / 报表（0.0.5 新增） / Data & reports (added in 0.0.5) ---------- */
  dashboard: [
    'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z',
    'M11 4v16',
    'M11 11h9',
  ],
  'chart-pie': [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
    'M12 12V3a9 9 0 0 1 7.8 13.5z',
  ],
  'trending-up': ['M4 17l5.5-5.5 3.5 3.5L20 8', 'M15 8h5v5'],
  'trending-down': ['M4 8l5.5 5.5L13 10l7 7', 'M15 17h5v-5'],
  activity: ['M3 12h3.5l3-8 4 16 3-8H21'],
  table: [
    'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z',
    'M4 9.5h16',
    'M9.5 9.5V20',
  ],

  /* ---------- 组织 / 账号（0.0.5 新增） / Organization & accounts (added in 0.0.5) ---------- */
  users: [
    'M9 11a3.2 3.2 0 1 0 0-6.4a3.2 3.2 0 1 0 0 6.4',
    'M3 19.5c0-2.9 2.7-4.8 6-4.8s6 1.9 6 4.8',
    'M16 5.2a3.2 3.2 0 0 1 0 6.2',
    'M17.5 14.9c2.1.5 3.5 2 3.5 4.1',
  ],
  'user-plus': [
    'M10 11.5a3.75 3.75 0 1 0 0-7.5a3.75 3.75 0 0 0 0 7.5',
    'M3 20c0-3.3 3.1-5.5 7-5.5c1.3 0 2.5.2 3.5.7',
    'M18 14v6',
    'M15 17h6',
  ],
  building: [
    'M5 20V6a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 14 6v14',
    'M14 10h4.5A1.5 1.5 0 0 1 20 11.5V20',
    'M3 20h18',
    'M8 8h3',
    'M8 12h3',
    'M8 16h3',
  ],
  briefcase: [
    'M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z',
    'M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7',
    'M4 12h16',
  ],
  'log-in': [
    'M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14',
    'M9 8l4 4-4 4',
    'M3.5 12h9.5',
  ],
  'log-out': [
    'M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10',
    'M15 8l4 4-4 4',
    'M19.5 12H10',
  ],
  key: [
    'M12 3.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7',
    'M12 10.5V21',
    'M12 17h3',
    'M12 20h2',
  ],

  /* ---------- 交易 / 电商（0.0.5 新增） / Commerce & shopping (added in 0.0.5) ---------- */
  'credit-card': [
    'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    'M3 10.5h18',
    'M7 15h4',
  ],
  wallet: [
    'M4 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z',
    'M4 9V7.5A1.5 1.5 0 0 1 5.5 6H16',
    'M16 12.5h4v3h-4a1.5 1.5 0 0 1 0-3z',
  ],
  money: [
    'M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5z',
    'M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
    'M6 10h.01',
    'M18 14h.01',
  ],
  'shopping-cart': [
    'M3 4h2.2l2.3 10.5a1.5 1.5 0 0 0 1.5 1.2h7.8a1.5 1.5 0 0 0 1.5-1.2L20 7.5H6',
    'M9 18.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3',
    'M17 18.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3',
  ],
  package: [
    'M12 3.2l8 4.3v9L12 20.8l-8-4.3v-9z',
    'M4 7.5l8 4.3 8-4.3',
    'M12 11.8V20.8',
  ],
  truck: [
    'M3 7.5A1.5 1.5 0 0 1 4.5 6h8A1.5 1.5 0 0 1 14 7.5V16H3z',
    'M14 9.5h3.2a1.5 1.5 0 0 1 1.3.8L20.5 14v2H14',
    'M8 16a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 0 0 0-3.6',
    'M17 16a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 0 0 0-3.6',
  ],
  receipt: [
    'M5 4h14v16l-2.5-1.7L14 20l-2-1.6L10 20l-2.5-1.7L5 20z',
    'M9 8.5h6',
    'M9 12.5h6',
  ],
  gift: [
    'M3.5 8.5h17V11h-17z',
    'M5 11v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-8',
    'M12 8.5V20.5',
    'M12 8.5S10.5 4 8.2 4a2.2 2.2 0 0 0 0 4.5',
    'M12 8.5S13.5 4 15.8 4a2.2 2.2 0 0 1 0 4.5',
  ],

  /* ---------- 设备 / 通讯（0.0.5 新增） / Devices & communication (added in 0.0.5) ---------- */
  phone: [
    'M21.5 16.9v2.6a1.9 1.9 0 0 1-2.1 1.9a18.6 18.6 0 0 1-8.1-2.9a18.3 18.3 0 0 1-5.6-5.6A18.6 18.6 0 0 1 2.8 4.8A1.9 1.9 0 0 1 4.7 2.7h2.6a1.9 1.9 0 0 1 1.9 1.6a12 12 0 0 0 .7 2.6a1.9 1.9 0 0 1-.4 2L8.3 10.1a15 15 0 0 0 5.6 5.6l1.2-1.2a1.9 1.9 0 0 1 2-.4a12 12 0 0 0 2.6.7a1.9 1.9 0 0 1 1.8 2.1z',
  ],
  mobile: [
    'M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5v15A1.5 1.5 0 0 1 15.5 21h-7A1.5 1.5 0 0 1 7 19.5z',
    'M11 18h2',
  ],
  printer: [
    'M7 8V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V8',
    'M4.5 8h15A1.5 1.5 0 0 1 21 9.5v5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 14.5v-5A1.5 1.5 0 0 1 4.5 8z',
    'M7 16v3.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5V16',
  ],
  wifi: ['M4 9.5a12 12 0 0 1 16 0', 'M7 13a8 8 0 0 1 10 0', 'M10 16.5a4 4 0 0 1 4 0', 'M12 20h.01'],
  server: [
    'M4 5h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    'M4 13h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z',
    'M7 8h.01',
    'M7 16h.01',
  ],

  /* ---------- 编辑 / 文件（0.0.5 新增） / Editing & files (added in 0.0.5) ---------- */
  save: [
    'M5 4.5A1.5 1.5 0 0 1 6.5 3h9L21 8.5v10A1.5 1.5 0 0 1 19.5 20h-13A1.5 1.5 0 0 1 5 18.5z',
    'M8 3v5h7V3',
    'M8 20v-5.5h8V20',
  ],
  share: [
    'M9.2 11.2l5.6-3.2',
    'M9.2 12.8l5.6 3.2',
    'M7 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
    'M17 4.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
    'M17 14.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
  ],
  undo: ['M8 5L4 9l4 4', 'M4 9h9a5.5 5.5 0 0 1 0 11h-3'],
  redo: ['M16 5l4 4-4 4', 'M20 9h-9a5.5 5.5 0 0 0 0 11h3'],
  history: [
    'M4 3v5h5',
    'M4.5 15a9 9 0 1 0 2.1-9.4L4 10',
    'M12 8v4.5l3 1.8',
  ],
  archive: [
    'M4 4.5h16A1.5 1.5 0 0 1 21.5 6v1A1.5 1.5 0 0 1 20 8.5H4A1.5 1.5 0 0 1 2.5 7V6A1.5 1.5 0 0 1 4 4.5z',
    'M4.5 8.5V19A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5V8.5',
    'M10 12h4',
  ],
  inbox: [
    'M4 12.5L6.2 5.6A1.5 1.5 0 0 1 7.6 4.5h8.8a1.5 1.5 0 0 1 1.4 1.1L20 12.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z',
    'M4 12.5h4l1 2.5h6l1-2.5h4',
  ],
  clipboard: [
    'M9 4.5H7.5A1.5 1.5 0 0 0 6 6v13a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V6a1.5 1.5 0 0 0-1.5-1.5H15',
    'M9.5 3.5h5a1 1 0 0 1 1 1V6a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z',
    'M9.5 11h5',
    'M9.5 15h3',
  ],
  'qr-code': [
    'M4 4h6v6H4z',
    'M14 4h6v6h-6z',
    'M4 14h6v6H4z',
    'M14 14h2v2h-2z',
    'M18 14h2v2h-2z',
    'M14 18h2v2h-2z',
    'M18 18h2v2h-2z',
  ],

  /* ---------- 播放 / 帮助 / 其它（0.0.5 新增） / Playback, help & misc (added in 0.0.5) ---------- */
  play: ['M8 5.5l11 6.5-11 6.5z'],
  pause: ['M9 5v14', 'M15 5v14'],
  'volume-x': ['M4 10v4h3l4 3.5v-11L7 10z', 'M16 10l4 4', 'M20 10l-4 4'],
  help: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
    'M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.7',
    'M12 17h.01',
  ],
  'dots-vertical': ['M12 5.5h.01', 'M12 12h.01', 'M12 18.5h.01'],
// 环形进度（0.1.x 新增）：轨道 + 填充两条弧，pathLength 归一到 100，便于按百分比算 dash / Ring progress (added in 0.1.x): track and fill arcs with pathLength normalized to 100 for percentage-based dashes
  'progress-ring': [
    { d: progressRingPath, className: 'ew-icon-progress-ring__track' },
    { d: progressRingPath, className: 'ew-icon-progress-ring__fill', pathLength: 100 },
  ],

  /* ---------- 0.0.12 新增：3D / 沉浸式场景 / Added in 0.0.12 for 3D & immersive scenes ---------- */
  fullscreen: [
    'M4 9.5V4h5.5',
    'M14.5 4H20v5.5',
    'M20 14.5V20h-5.5',
    'M9.5 20H4v-5.5',
    'M9.5 9.5h5v5h-5z',
  ],
  'fullscreen-exit': [
    'M9.5 4v5.5H4',
    'M14.5 4v5.5H20',
    'M20 14.5h-5.5V20',
    'M4 14.5h5.5V20',
    'M9.5 9.5h5v5h-5z',
  ],
  gyroscope: [
    'M9.5 5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 13 20h-2a1.5 1.5 0 0 1-1.5-1.5z',
    'M4 12a8 8 0 0 1 3-6.2',
    'M20 12a8 8 0 0 1-3 6.2',
    'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',
  ],
  'camera-reset': [
    'M4 9.5A1.5 1.5 0 0 1 5.5 8h2.3l1.2-2.2h6L16.2 8h2.3A1.5 1.5 0 0 1 20 9.5v8A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z',
    'M12 9.5a3 3 0 1 0 3 3',
    'M15 10.1v2.4h-2.4',
  ],

  /* ---------- 0.0.12 新增：工具 / 打击类图形 / Added in 0.0.12: tools & impact ---------- */
  bullet: [
    'M8 9h6.5l3.5 3-3.5 3H8z',
    'M10.5 11.5h3',
    'M3 10h3.5',
    'M2 12h3.5',
    'M3 14h3.5',
  ],
  shot: [
    'M3.5 10h4.5l2.5 2-2.5 2H3.5z',
    'M14 8.5h.01',
    'M17.5 10.5h.01',
    'M15 13h.01',
    'M19.5 7.5h.01',
    'M20 14h.01',
  ],
  sledge: [
    'M7.6 6.3l6.2-3.1 2.6 5.2-6.2 3.1z',
    'M10.3 11.7L4.3 19.7',
    'M18.5 4.5l2-2',
    'M19.5 7.5h2',
    'M17 2.5h2',
  ],
  tape: [
    'M5 12a6 6 0 1 0 12 0a6 6 0 0 0-12 0',
    'M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 0 0-5 0',
    'M17 10.5h4v3h-4',
    'M17 14.5h3.2',
  ],
  'glass-pane': [
    'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z',
    'M13.5 4l-2.5 5.5 2.5 2.5-1.5 3 1.5 5',
    'M11 9.5l-3.2 1.4',
  ],

  /* ---------- 0.0.13 新增：音乐 / 音频 / Added in 0.0.13 for music & audio ---------- */
  music: [
    'M9 18a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5',
    'M11.5 16V6l8-2v10',
    'M17 18a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5',
  ],
  disc: [
    'M4 12a8 8 0 1 0 16 0a8 8 0 0 0-16 0',
    'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7',
    'M12 11.8h.01',
  ],
  waveform: ['M4 10v4', 'M7.5 7v10', 'M11 10.5v3', 'M14.5 5v14', 'M18 8.5v7', 'M21 11v2'],

  /* ---------- 0.0.13 新增：业务语义图标 / Added in 0.0.13 for common product semantics ---------- */
  bulb: [
    'M9.2 17.2a6 6 0 1 1 5.6 0V19H9.2z',
    'M9.8 21h4.4',
    'M10.5 14.5h3',
  ],
  book: [
    'M4 5.5A1.5 1.5 0 0 1 5.5 4H19v16H5.5A1.5 1.5 0 0 1 4 18.5z',
    'M8 4v16',
    'M11.5 8.5h4.5',
  ],
  'graduation-cap': [
    'M2.5 8.5L12 4l9.5 4.5L12 13z',
    'M6 10.4V15c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-4.6',
    'M21.5 8.5v5',
  ],
  puzzle: [
    'M5 8h3.2a1.9 1.9 0 1 1 3.8 0H15v3.2a1.9 1.9 0 1 0 0 3.8V19H5z',
    'M15 8h4v4h-2.2a1.9 1.9 0 1 1-1.8-1.9z',
  ],
  flame: [
    'M12 3.5c3 3.2 5 5.9 5 9a5 5 0 0 1-10 0c0-1.7.7-2.9 1.7-4.2c.3 1 .9 1.8 1.7 2.1c.4-2.5.8-4.5 1.6-6.9z',
    'M12 18.5a2.2 2.2 0 0 1-2.2-2.2c0-1.1.7-1.8 2.2-3.3c1.5 1.5 2.2 2.2 2.2 3.3a2.2 2.2 0 0 1-2.2 2.2z',
  ],
  trophy: [
    'M8 4h8v3.5a4 4 0 0 1-8 0z',
    'M8 5.5H5.5a2.5 2.5 0 0 0 2.6 4.5',
    'M16 5.5h2.5a2.5 2.5 0 0 1-2.6 4.5',
    'M12 11.5V16',
    'M10 16h4v4h-4z',
    'M8.5 20h7',
  ],
} as const satisfies Record<string, readonly IconPart[]>

/**
 * 品牌图标（0.0.5 新增）：官方实心标志（Simple Icons，CC0），统一 24×24、单条路径，
 * Brand icons (added in 0.0.5): official solid marks (Simple Icons, CC0), all 24×24 single paths.
 * 渲染时 fill=currentColor、不描边。与描边图标分开放，避免混进线性图标总览。
 * Rendered with fill=currentColor and no stroke; kept apart from stroked icons so they stay out of the line-icon overview.
 */
export const brandIconPaths = {
  github: [
    'M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  ],
  gitee: [
    'M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12a12 12 0 0 0 12-12A12 12 0 0 0 12 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.59.59 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296Z',
  ],
  gitcode: [
    'm15.585 4.586l.486-.274q.032.17.06.303c.032.158.06.289.072.418c.103 1.118.665 1.941 1.462 2.127c1.165.27 2.264-.177 2.856-1.164c.711-1.184.403-2.634-.808-3.507C16.346.061 12.647-.609 8.663.56C.072 3.095-2.867 13.65 3.23 20.122c2.608 2.769 5.92 3.964 9.68 3.873c4.817-.113 8.285-2.513 10.5-6.674c1.57-2.952-.137-6.178-3.405-6.849a21 21 0 0 0-5.675-.362a4.8 4.8 0 0 0-1.805.548c-.625.325-.805.998-.735 1.666c.065.608.531.972 1.086 1.064c1.118.175 2.25.277 3.378.37c.327.027.657.03.986.033c.473.005.944.01 1.405.086c1.314.217 1.766 1.284 1.09 2.425a4.7 4.7 0 0 1-.577.766a6.55 6.55 0 0 1-3.318 1.964c-2.333.57-4.669.603-6.99-.13c-2.645-.835-4.221-2.777-4.277-5.392A9.1 9.1 0 0 1 5.76 8.907c.36-.654.558-1.327.503-2.067a26 26 0 0 1-.05-.972l-.025-.565q.401.084.792.212c1.011.406 2.007.592 3.102.294a5.6 5.6 0 0 1 1.902-.122a4.76 4.76 0 0 0 2.921-.714c.218-.128.439-.251.681-.387',
  ],
} as const satisfies Record<string, readonly IconPart[]>

/**
 * 装饰插画（0.0.7 新增）：首页控制台的虚线描边画。
 * Decorative illustrations (added in 0.0.7): dashed-stroke drawings for the home dashboard.
 * 与 iconPaths 分开放，不计入图标总数；使用时通过 viewBox 覆盖视口，
 * Stored separately from iconPaths and excluded from the icon count; override the viewBox when using them.
 * 分组颜色由 icon.css 里的 ew-icon-illustration__* 类映射到主题令牌。
 * Group colors are mapped to theme tokens by the ew-icon-illustration__* classes in icon.css.
 */
export const illustrationPaths = {
  'console-illustration': [
    {
      tag: 'g',
      className: 'ew-icon-illustration__accent',
      children: [
        { tag: 'rect', x: 346, y: 26, width: 268, height: 168, rx: 14 },
        { tag: 'line', x1: 346, y1: 64, x2: 614, y2: 64 },
        { tag: 'circle', cx: 366, cy: 45, r: 3.5 },
        { tag: 'circle', cx: 380, cy: 45, r: 3.5 },
        { tag: 'circle', cx: 394, cy: 45, r: 3.5 },
        { tag: 'rect', x: 372, y: 138, width: 22, height: 40, rx: 6 },
        { tag: 'rect', x: 404, y: 120, width: 22, height: 58, rx: 6 },
        { tag: 'rect', x: 436, y: 144, width: 22, height: 34, rx: 6 },
        { tag: 'rect', x: 468, y: 106, width: 22, height: 72, rx: 6 },
        { tag: 'line', x1: 512, y1: 112, x2: 592, y2: 112 },
        { tag: 'line', x1: 512, y1: 130, x2: 564, y2: 130 },
        { tag: 'line', x1: 512, y1: 148, x2: 578, y2: 148 },
        { tag: 'rect', x: 512, y: 162, width: 76, height: 20, rx: 6 },
      ],
    },
    {
      tag: 'g',
      className: 'ew-icon-illustration__ok',
      children: [
        { tag: 'rect', x: 56, y: 50, width: 140, height: 46, rx: 12 },
        { tag: 'line', x1: 76, y1: 73, x2: 148, y2: 73 },
        { tag: 'rect', x: 36, y: 116, width: 176, height: 46, rx: 12 },
        { tag: 'line', x1: 56, y1: 139, x2: 176, y2: 139 },
        { tag: 'rect', x: 76, y: 182, width: 120, height: 46, rx: 12 },
        { tag: 'line', x1: 96, y1: 205, x2: 166, y2: 205 },
      ],
    },
    {
      tag: 'g',
      className: 'ew-icon-illustration__warn',
      children: [
        { tag: 'polyline', points: '692,186 728,146 764,164 800,108 836,136 878,82' },
        { tag: 'circle', cx: 728, cy: 146, r: 3 },
        { tag: 'circle', cx: 800, cy: 108, r: 3 },
        { tag: 'circle', cx: 878, cy: 82, r: 3 },
      ],
    },
    {
      tag: 'g',
      className: 'ew-icon-illustration__muted',
      children: [
        { tag: 'line', x1: 676, y1: 204, x2: 676, y2: 74 },
        { tag: 'line', x1: 676, y1: 204, x2: 904, y2: 204 },
        { tag: 'circle', cx: 872, cy: 44, r: 20 },
        { tag: 'line', x1: 292, y1: 26, x2: 304, y2: 26 },
        { tag: 'line', x1: 298, y1: 20, x2: 298, y2: 32 },
        { tag: 'circle', cx: 322, cy: 208, r: 3 },
        { tag: 'circle', cx: 640, cy: 214, r: 3 },
        { tag: 'line', x1: 56, y1: 240, x2: 904, y2: 240 },
      ],
    },
  ],
} as const satisfies Record<string, readonly IconPart[]>

/** 整幅多色插画：自带坐标系与默认尺寸 / A full multi-color picture with its own coordinate system and default size */
export interface PictureEntry {
  /** 插画自身坐标系 / The picture's own coordinate system */
  viewBox: string
  /** 缺省渲染高度（px），宽度按 viewBox 比例推导 / Default render height in px; width follows the viewBox ratio */
  defaultSize?: number
  parts: readonly IconPart[]
}

/**
 * 多色插画（0.0.9 新增）：节点自带 fill / stroke / transform，根节点不参与着色。
 * Multi-color pictures (added in 0.0.9): nodes carry their own fill / stroke / transform and the root does not tint them.
 * 与 iconPaths 分开放，避免与同名线性图标冲突（如 upload），插画统一用 -picture 后缀。
 * Stored apart from iconPaths so they never clash with a line icon of the same name (e.g. upload); pictures use a -picture suffix.
 * 顺序即图层顺序，不可重排；颜色用资产固有色，深浅色主题下保持不变。
 * Order is the paint order and must not be rearranged; colors are the asset's own and stay identical across themes.
 */
export const picturePaths = {
  'upload-picture': {
    viewBox: '0 0 115 84',
    defaultSize: 84,
    parts: [
      // 左上：青绿色卡片 / Top left: teal card
      {
        tag: 'rect',
        x: 0,
        y: 17.0742,
        width: 44.1832,
        height: 43.6431,
        rx: 12,
        transform: 'rotate(-22.7338 0 17.0742)',
        fill: '#9CE5ED',
      },
      // 右上：浅蓝卡片 / Top right: light blue card
      {
        tag: 'rect',
        x: 73.4043,
        y: 8.54297,
        width: 43.7267,
        height: 50.5284,
        rx: 8,
        transform: 'rotate(17.403 73.4043 8.54297)',
        fill: '#679EFE',
      },
      // 白色箭头：压在青绿卡片上，会被主卡片盖住一部分 / White arrow, partly covered by the front card
      {
        tag: 'path',
        d: 'M30.4917 28.1369L40.8865 33.4564L37.2232 34.9524L29.5302 31.0159L26.7919 39.2122L23.1285 40.7082L26.8287 29.6338L16.8967 24.5516L20.5601 23.0556L27.7902 26.7549L30.3639 19.052L34.0273 17.556L30.4917 28.1369Z',
        fill: '#FFFFFF',
      },
      // 浅蓝卡片上的三条白色文字线 / Three white text lines on the light blue card
      { tag: 'path', d: 'M77.5088 26.3047L101.057 33.7966', stroke: '#FFFFFF', strokeWidth: 3 },
      { tag: 'path', d: 'M72.2646 42.7871L86.3938 47.2823', stroke: '#FFFFFF', strokeWidth: 3 },
      { tag: 'path', d: 'M74.8867 34.5469L98.4353 42.0388', stroke: '#FFFFFF', strokeWidth: 3 },
      // 主卡片：品牌蓝，改成 var(--ew-accent) 即可跟随主题 / Front card: brand blue, swap to var(--ew-accent) to follow the theme
      {
        tag: 'rect',
        x: 31.583,
        y: 38.6641,
        width: 44.9157,
        height: 44.3666,
        rx: 12,
        transform: 'rotate(-0.134233 31.583 38.6641)',
        fill: '#3964FE',
      },
      // 主卡片上的白色波浪线与圆点 / White wave line and dot on the front card
      {
        tag: 'path',
        d: 'M38.9521 73.0337C39.6129 71.7086 41.7113 66.0937 43.5113 61.1663C44.1607 59.3885 46.7484 59.3923 47.4591 61.1465C48.9728 64.8828 50.7969 68.6922 51.9988 69.1925C54.2946 70.1482 57.9854 59.3573 68.0064 70.1801',
        stroke: '#FFFFFF',
        strokeWidth: 3,
      },
      { tag: 'circle', cx: 60.6157, cy: 52.247, r: 4.38794, fill: '#FFFFFF' },
    ],
  },
} as const satisfies Record<string, PictureEntry>

export type BrandIconName = keyof typeof brandIconPaths
export type IllustrationName = keyof typeof illustrationPaths
export type PictureName = keyof typeof picturePaths
export type IconName = keyof typeof iconPaths | BrandIconName | IllustrationName | PictureName
