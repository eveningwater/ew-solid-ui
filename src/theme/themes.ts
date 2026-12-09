import type { DesignToken, CssVar } from './tokens'

export type { DesignToken, CssVar }

export interface Theme {
  id: string
  name: string
  /** 深色主题标记，会同步写到 data-ew-dark 属性上 */
  dark: boolean
  vars: Partial<Record<CssVar, string>>
}

export const DEFAULT_THEME_ID = 'classic'

/** 自定义主题的 id / Id of the custom theme */
export const CUSTOM_THEME_ID = 'custom'

/** 自定义主题暴露给使用方的 4 个变量 / The four variables the custom theme exposes */
export const CUSTOM_THEME_VARS: readonly CssVar[] = [
  '--ew-accent', // 主色 / Accent color
  '--ew-paper', // 页面底色 / Page background
  '--ew-card', // 卡片底色 / Card surface
  '--ew-ink', // 文字颜色 / Text color
]

/** 与 styles/tokens.css 的 :root 默认值保持一致 */
export const PRESET_THEMES: Theme[] = [
  {
    id: 'classic',
    name: '纸韵',
    dark: false,
    vars: {
      '--ew-ink': '#26221e',
      '--ew-ink-soft': '#4a443e',
      '--ew-muted': '#837a70',
      '--ew-on-accent': '#fffdf8',
      '--ew-paper': '#f6f2ea',
      '--ew-card': '#fffdf8',
      '--ew-fill': '#f2ece0',
      '--ew-fill-strong': '#e7e1d6',
      '--ew-line': '#e7e1d6',
      '--ew-line-strong': '#d8cfc0',
      '--ew-accent': '#9a5b33',
      '--ew-accent-strong': '#7d4523',
      '--ew-accent-soft': '#f3e6da',
      '--ew-ok': '#2f7d5c',
      '--ew-ok-soft': '#e4f1ea',
      '--ew-warn': '#a9761d',
      '--ew-warn-soft': '#fbf0d9',
      '--ew-danger': '#b3382c',
      '--ew-danger-strong': '#93291f',
      '--ew-danger-soft': '#fbe7e4',
    },
  },
  {
    id: 'ink',
    name: '墨夜',
    dark: true,
    vars: {
      '--ew-ink': '#e8e4dd',
      '--ew-ink-soft': '#c8c1b6',
      '--ew-muted': '#7a7267',
      '--ew-on-accent': '#12211c',
      '--ew-paper': '#18191d',
      '--ew-card': '#212329',
      '--ew-fill': '#282b33',
      '--ew-fill-strong': '#33363f',
      '--ew-line': '#2f2d30',
      '--ew-line-strong': '#3d3a3f',
      '--ew-accent': '#6bb9a1',
      '--ew-accent-strong': '#4d947d',
      '--ew-accent-soft': '#1d3a33',
      '--ew-ok': '#6bb98f',
      '--ew-ok-soft': '#1c3329',
      '--ew-warn': '#d7a44a',
      '--ew-warn-soft': '#3a2f1a',
      '--ew-danger': '#e0715f',
      '--ew-danger-strong': '#c25a4a',
      '--ew-danger-soft': '#3b201d',
    },
  },
  {
    id: 'mint',
    name: '薄荷',
    dark: false,
    vars: {
      '--ew-ink': '#1d3027',
      '--ew-ink-soft': '#3b5a4d',
      '--ew-muted': '#6c8076',
      '--ew-on-accent': '#ffffff',
      '--ew-paper': '#f2faf5',
      '--ew-card': '#ffffff',
      '--ew-fill': '#e9f5ef',
      '--ew-fill-strong': '#d8ebe1',
      '--ew-line': '#d8e8e0',
      '--ew-line-strong': '#c2d9cd',
      '--ew-accent': '#2d8f73',
      '--ew-accent-strong': '#1f6d56',
      '--ew-accent-soft': '#d8f0e6',
      '--ew-ok': '#2f7d5c',
      '--ew-ok-soft': '#e0f2e8',
      '--ew-warn': '#a9761d',
      '--ew-warn-soft': '#fbf0d9',
      '--ew-danger': '#b3382c',
      '--ew-danger-strong': '#93291f',
      '--ew-danger-soft': '#fbe7e4',
    },
  },
  {
    id: 'sakura',
    name: '樱粉',
    dark: false,
    vars: {
      '--ew-ink': '#3a2b33',
      '--ew-ink-soft': '#5d4853',
      '--ew-muted': '#8c7680',
      '--ew-on-accent': '#ffffff',
      '--ew-paper': '#fff5f7',
      '--ew-card': '#ffffff',
      '--ew-fill': '#fbeef2',
      '--ew-fill-strong': '#f7dfe7',
      '--ew-line': '#f0dde4',
      '--ew-line-strong': '#e3cbd4',
      '--ew-accent': '#c96286',
      '--ew-accent-strong': '#a24669',
      '--ew-accent-soft': '#f7dfe7',
      '--ew-ok': '#2f7d5c',
      '--ew-ok-soft': '#e4f1ea',
      '--ew-warn': '#a9761d',
      '--ew-warn-soft': '#fbf0d9',
      '--ew-danger': '#b3382c',
      '--ew-danger-strong': '#93291f',
      '--ew-danger-soft': '#fbe7e4',
    },
  },
  {
    id: 'sky',
    name: '晴空',
    dark: false,
    vars: {
      '--ew-ink': '#1e2b3a',
      '--ew-ink-soft': '#3a4a5c',
      '--ew-muted': '#6d7c8d',
      '--ew-on-accent': '#ffffff',
      '--ew-paper': '#f5f9fd',
      '--ew-card': '#ffffff',
      '--ew-fill': '#edf4fb',
      '--ew-fill-strong': '#dde9f6',
      '--ew-line': '#d9e2ec',
      '--ew-line-strong': '#c5d2e0',
      '--ew-accent': '#2e6fb4',
      '--ew-accent-strong': '#1f558f',
      '--ew-accent-soft': '#d6e6f6',
      '--ew-ok': '#2f7d5c',
      '--ew-ok-soft': '#e4f1ea',
      '--ew-warn': '#a9761d',
      '--ew-warn-soft': '#fbf0d9',
      '--ew-danger': '#b3382c',
      '--ew-danger-strong': '#93291f',
      '--ew-danger-soft': '#fbe7e4',
    },
  },
  {
    id: 'glass',
    name: '琉璃',
    dark: false,
    vars: {
      '--ew-ink': '#16202e',
      '--ew-ink-soft': '#3f4d60',
      '--ew-muted': '#6b7a8d',
      '--ew-on-accent': '#ffffff',
      '--ew-paper':
        'linear-gradient(135deg, #eef4ff 0%, #f6f1ff 34%, #eafaf6 68%, #fff5ee 100%)',
      '--ew-card': '#ffffff',
      '--ew-fill': '#eef3fa',
      '--ew-fill-strong': '#e1e9f4',
      '--ew-line': '#dbe4f0',
      '--ew-line-strong': '#c4d2e4',
      '--ew-accent': '#2f6fed',
      '--ew-accent-strong': '#1e56c8',
      '--ew-accent-soft': '#e2ecff',
      '--ew-ok': '#1f8a5b',
      '--ew-ok-soft': '#e1f4ea',
      '--ew-warn': '#b26a00',
      '--ew-warn-soft': '#fbefd9',
      '--ew-danger': '#cc3a30',
      '--ew-danger-strong': '#a92a22',
      '--ew-danger-soft': '#fbe6e3',
      '--ew-mask': 'rgba(18, 30, 48, 0.34)',
      '--ew-shadow-sm': '0 1px 2px rgba(34, 58, 92, 0.08)',
      '--ew-shadow-md': '0 6px 18px rgba(34, 58, 92, 0.12)',
      '--ew-shadow-lg': '0 18px 46px rgba(34, 58, 92, 0.18)',
      '--ew-glass-blur': '22px',
      '--ew-glass-saturate': '170%',
      '--ew-glass-surface': 'rgba(255, 255, 255, 0.52)',
      '--ew-glass-surface-strong': 'rgba(255, 255, 255, 0.72)',
      '--ew-glass-tint': 'rgba(255, 255, 255, 0.16)',
      '--ew-glass-rim': 'rgba(255, 255, 255, 0.72)',
      '--ew-glass-rim-outer': 'rgba(120, 145, 180, 0.22)',
      '--ew-glass-specular': 'rgba(255, 255, 255, 0.6)',
      '--ew-glass-shadow':
        '0 18px 50px -10px rgba(38, 58, 92, 0.2), 0 4px 14px -4px rgba(38, 58, 92, 0.12)',
      '--ew-glass-fallback': 'rgba(248, 251, 255, 0.97)',
    },
  },
]

export const THEME_IDS = PRESET_THEMES.map(theme => theme.id)

const PRESET_MAP = new Map(PRESET_THEMES.map(theme => [theme.id, theme]))

/** 按 id 取预设主题，找不到时回退到默认主题 */
export function getPresetTheme(id: string): Theme {
  return PRESET_MAP.get(id) ?? PRESET_MAP.get(DEFAULT_THEME_ID)!
}

export function isPresetTheme(id: string): boolean {
  return PRESET_MAP.has(id)
}

/**
 * 计算 #rrggbb 的相对亮度（0 全黑，1 全白），只支持 6 位十六进制。
 * 其它格式（例如琉璃的渐变底色）返回 undefined，由调用方决定回退。
 * Relative luminance of a #rrggbb color (0 black, 1 white); only 6-digit hex is supported.
 * Other formats (e.g. the glass gradient background) return undefined and let the caller fall back.
 */
function hexLuminance(color: string | undefined): number | undefined {
  const match = /^#([0-9a-f]{6})$/i.exec(color?.trim() ?? '')
  if (!match) return undefined
  const value = Number.parseInt(match[1], 16)
  const channels = [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff].map(
    channel => channel / 255,
  )
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

/**
 * 以 classic 预设为底合并自定义变量，得到可切换的 Theme。
 * 深浅由 --ew-paper 的亮度推导，底色偏暗时自动按深色主题处理。
 * Merges the custom variables onto the classic preset to build a switchable theme.
 * Dark mode is derived from the luminance of --ew-paper, so a dark surface turns dark automatically.
 */
export function buildCustomTheme(vars: Partial<Record<CssVar, string>> = {}): Theme {
  const merged = { ...getPresetTheme(DEFAULT_THEME_ID).vars, ...vars }
  const luminance = hexLuminance(merged['--ew-paper'])
  return {
    id: CUSTOM_THEME_ID,
    name: '自定义',
    dark: luminance !== undefined && luminance < 0.45,
    vars: merged,
  }
}
