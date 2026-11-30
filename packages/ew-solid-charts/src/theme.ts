/**
 * 图表主题：读取宿主元素的 --ew-* 令牌，生成 ECharts 配色。
 * 主题切换只改变 CSS 变量，图表会重新读取并刷新，不需要重建组件。
 */
export interface ChartTheme {
  /** 系列调色板 */
  palette: string[]
  /** 主文字 */
  text: string
  /** 次要文字 / 轴标签 */
  textSoft: string
  /** 分割线 / 描边 */
  line: string
  /** tooltip 背景 */
  panel: string
  fontFamily: string
  /** 宿主是否处于深色主题 */
  dark: boolean
}

const FALLBACK_THEME: ChartTheme = {
  palette: ['#9a5b33', '#2f7d5c', '#a9761d', '#b3382c', '#6b7fd7', '#8b6fa8'],
  text: '#26221e',
  textSoft: '#837a70',
  line: '#e7e1d6',
  panel: '#fffdf8',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  dark: false,
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

const toRgb = (color: string): [number, number, number] | null => {
  if (!HEX.test(color)) return null
  const hex = color.slice(1)
  const full = hex.length === 3 ? hex.split('').map(char => char + char).join('') : hex
  const value = Number.parseInt(full, 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

/** 线性混合两个颜色：ratio 为 0 返回 from，为 1 返回 to */
export const mixColor = (from: string, to: string, ratio: number): string => {
  const a = toRgb(from)
  const b = toRgb(to)
  if (!a || !b) return from
  const mix = (start: number, end: number) => Math.round(start + (end - start) * ratio)
  return `#${mix(a[0], b[0]).toString(16).padStart(2, '0')}${mix(a[1], b[1])
    .toString(16)
    .padStart(2, '0')}${mix(a[2], b[2]).toString(16).padStart(2, '0')}`
}

/** 从元素上读取设计令牌，缺失时回退到默认纸韵主题 */
export const readChartTheme = (element: HTMLElement | null): ChartTheme => {
  if (!element || typeof getComputedStyle !== 'function') return FALLBACK_THEME

  const styles = getComputedStyle(element)
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback

  const accent = read('--ew-accent', FALLBACK_THEME.palette[0])
  const ink = read('--ew-ink', FALLBACK_THEME.text)
  const paper = read('--ew-paper', FALLBACK_THEME.panel)

  return {
    palette: [
      accent,
      read('--ew-ok', FALLBACK_THEME.palette[1]),
      read('--ew-warn', FALLBACK_THEME.palette[2]),
      read('--ew-danger', FALLBACK_THEME.palette[3]),
      mixColor(accent, ink, 0.4),
      mixColor(accent, paper, 0.45),
    ],
    text: ink,
    textSoft: read('--ew-muted', FALLBACK_THEME.textSoft),
    line: read('--ew-line', FALLBACK_THEME.line),
    panel: read('--ew-card', FALLBACK_THEME.panel),
    fontFamily: read('--ew-font-sans', FALLBACK_THEME.fontFamily),
    dark: element.closest('[data-ew-dark]') !== null,
  }
}
