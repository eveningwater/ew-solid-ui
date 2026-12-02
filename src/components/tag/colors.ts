import { isString } from '@ew-color-picker/utils'

/** antd 的 11 个预设色 / The 11 preset colors from antd */
export const TAG_PRESET_COLORS = [
  'magenta',
  'red',
  'volcano',
  'orange',
  'gold',
  'lime',
  'green',
  'cyan',
  'blue',
  'geekblue',
  'purple',
] as const

/** antd 的 5 个预设状态色 / The 5 preset status colors from antd */
export const TAG_STATUS_COLORS = ['success', 'processing', 'error', 'default', 'warning'] as const

export type TagPresetColor = (typeof TAG_PRESET_COLORS)[number]
export type TagStatusColor = (typeof TAG_STATUS_COLORS)[number]
export type TagColor = TagPresetColor | TagStatusColor | (string & {})

/** 预设色与状态色对应的基准色值 / Base color values for the preset and status colors */
const TAG_COLOR_PALETTE: Record<TagPresetColor | TagStatusColor, string> = {
  magenta: '#eb2f96',
  red: '#f5222d',
  volcano: '#fa541c',
  orange: '#fa8c16',
  gold: '#faad14',
  lime: '#a0d911',
  green: '#52c41a',
  cyan: '#13c2c2',
  blue: '#1677ff',
  geekblue: '#2f54eb',
  purple: '#722ed1',
  success: '#52c41a',
  processing: '#1677ff',
  error: '#ff4d4f',
  default: '#8c8c8c',
  warning: '#faad14',
}

export const isPresetTagColor = (
  color?: string,
): color is TagPresetColor | TagStatusColor =>
  isString(color) && Object.prototype.hasOwnProperty.call(TAG_COLOR_PALETTE, color)

/** 预设色取调色板，其余按自定义 CSS 颜色原样使用 / Preset colors resolve through the palette; anything else is used as a raw CSS color */
export const resolveTagColor = (color?: string): string | undefined =>
  color === undefined ? undefined : (TAG_COLOR_PALETTE[color as TagPresetColor] ?? color)