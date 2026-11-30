/**
 * 颜色工具：换算与校验全部委托给 @ew-color-picker/utils。
 * 本文件只补它没有的宽松 HEX 归一化，以及 Solid 侧更顺手的入参/返回结构。
 * HSL 采用 ew-color-picker 的量纲：h 为 0-360，s / l 为 0-100。
 */
import {
  clamp,
  colorHexToRgba,
  colorRegExp,
  colorHslaToRgba,
  getContrastColor,
  parseRgbaString,
  rgbToHsl,
  rgbaToHex,
} from '@ew-color-picker/utils'

export {
  getColorBrightness,
  isDarkColor,
  isValidColor,
  isStrictColorFormat,
  type HslaColor,
  type HsvaColor,
  type RgbaColor,
} from '@ew-color-picker/utils'

export interface RGB {
  r: number
  g: number
  b: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

const byte = (n: number) => clamp(Math.round(n), 0, 255)

/** 把 #rgb / #rrggbb / 不带 # 的写法归一化成小写 #rrggbb；非法返回 null */
export function normalizeHex(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  const hex = raw.startsWith('#') ? raw : `#${raw}`
  if (!colorRegExp.test(hex)) return null
  const rgba = parseRgbaString(colorHexToRgba(hex))
  return rgba ? rgbaToHex(rgba).toLowerCase() : null
}

export function isValidHex(input: string): boolean {
  return normalizeHex(input) !== null
}

/** HEX → RGB；非法返回 null */
export function hexToRgb(input: string): RGB | null {
  const hex = normalizeHex(input)
  if (!hex) return null
  const rgba = parseRgbaString(colorHexToRgba(hex))
  return rgba ? { r: rgba.r, g: rgba.g, b: rgba.b } : null
}

/** RGB → HEX，越界分量按 0-255 截断 */
export function rgbToHex(r: number, g: number, b: number): string {
  return rgbaToHex({ r: byte(r), g: byte(g), b: byte(b), a: 1 })
}

export { rgbToHsl }

/** HSL → RGB（h 0-360，s / l 0-100） */
export function hslToRgb(h: number, s: number, l: number): RGB {
  const rgba = parseRgbaString(colorHslaToRgba({ h, s, l, a: 1 }))
  return rgba ? { r: rgba.r, g: rgba.g, b: rgba.b } : { r: 0, g: 0, b: 0 }
}

/** HEX → HSL；非法返回 null */
export function hexToHsl(input: string): HSL | null {
  const rgb = hexToRgb(input)
  return rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null
}

/** HSL → HEX（h 0-360，s / l 0-100） */
export function hslToHex(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(h, s, l)
  return rgbToHex(r, g, b)
}

/**
 * 根据背景色返回可读性更好的前景色（委托 getContrastColor）：
 * 第二个参数用于浅色背景，第三个参数用于深色背景。
 */
export const readableTextColor = getContrastColor
