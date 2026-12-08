/**
 * 设计令牌：CSS 变量名的唯一来源。
 * 组件样式只引用这些变量，主题切换只改变量值。
 */

export const designTokens = {
  /* 字体 */
  fontSans: '--ew-font-sans',
  fontSerif: '--ew-font-serif',
  fontSize: '--ew-font-size',
  lineHeight: '--ew-line-height',

  /* 文字 */
  ink: '--ew-ink',
  inkSoft: '--ew-ink-soft',
  muted: '--ew-muted',
  onAccent: '--ew-on-accent',

  /* 背景 */
  paper: '--ew-paper',
  card: '--ew-card',
  fill: '--ew-fill',
  fillStrong: '--ew-fill-strong',

  /* 描边 */
  line: '--ew-line',
  lineStrong: '--ew-line-strong',

  /* 强调色 */
  accent: '--ew-accent',
  accentStrong: '--ew-accent-strong',
  accentSoft: '--ew-accent-soft',

  /* 语义色 */
  ok: '--ew-ok',
  okSoft: '--ew-ok-soft',
  warn: '--ew-warn',
  warnSoft: '--ew-warn-soft',
  danger: '--ew-danger',
  dangerStrong: '--ew-danger-strong',
  dangerSoft: '--ew-danger-soft',

  /* 遮罩 */
  mask: '--ew-mask',

  /* 圆角 */
  radiusSm: '--ew-radius-sm',
  radiusMd: '--ew-radius-md',
  radiusLg: '--ew-radius-lg',
  radiusFull: '--ew-radius-full',

  /* 阴影 */
  shadowSm: '--ew-shadow-sm',
  shadowMd: '--ew-shadow-md',
  shadowLg: '--ew-shadow-lg',

  /* 玻璃材质 */
  glassBlur: '--ew-glass-blur',
  glassSaturate: '--ew-glass-saturate',
  glassSurface: '--ew-glass-surface',
  glassSurfaceStrong: '--ew-glass-surface-strong',
  glassTint: '--ew-glass-tint',
  glassRim: '--ew-glass-rim',
  glassRimOuter: '--ew-glass-rim-outer',
  glassSpecular: '--ew-glass-specular',
  glassShadow: '--ew-glass-shadow',
  glassFallback: '--ew-glass-fallback',

  /* 控件高度 */
  controlSm: '--ew-control-sm',
  controlMd: '--ew-control-md',
  controlLg: '--ew-control-lg',

  /* 层级 */
  zPopover: '--ew-z-popover',
  zModal: '--ew-z-modal',
  zToast: '--ew-z-toast',
} as const

/** 令牌语义名 */
export type DesignToken = keyof typeof designTokens

/** CSS 变量名，形如 `--ew-accent` */
export type CssVar = (typeof designTokens)[DesignToken]

/** 全部 CSS 变量名 */
export const cssVars = Object.values(designTokens) as CssVar[]

/** 取令牌对应的 var() 表达式，例如 cssVarValue('accent', '#fff') */
export function cssVarValue(token: DesignToken, fallback?: string): string {
  return fallback ? `var(${designTokens[token]}, ${fallback})` : `var(${designTokens[token]})`
}
