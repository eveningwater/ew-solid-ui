import { describe, expect, it } from 'vitest'
import {
  getColorBrightness,
  hexToHsl,
  hexToRgb,
  hslToHex,
  hslToRgb,
  isDarkColor,
  isValidHex,
  normalizeHex,
  readableTextColor,
  rgbToHex,
  rgbToHsl,
} from './color'

describe('normalizeHex', () => {
  it('补全三位缩写并转小写', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc')
    expect(normalizeHex('9a5b33')).toBe('#9a5b33')
    expect(normalizeHex('#9A5B33')).toBe('#9a5b33')
  })

  it('非法值返回 null', () => {
    expect(normalizeHex('')).toBeNull()
    expect(normalizeHex('#12345')).toBeNull()
    expect(normalizeHex('zzzzzz')).toBeNull()
  })

  it('isValidHex 与 normalizeHex 一致', () => {
    expect(isValidHex('#fff')).toBe(true)
    expect(isValidHex('#ffff')).toBe(false)
  })
})

describe('hex / rgb 互转', () => {
  it('解析六位 HEX', () => {
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 })
    expect(hexToRgb('00ff00')).toEqual({ r: 0, g: 255, b: 0 })
    expect(hexToRgb('not-a-color')).toBeNull()
  })

  it('RGB 转 HEX 会四舍五入、补零并截断越界值', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000')
    expect(rgbToHex(0, 128, 255)).toBe('#0080ff')
    expect(rgbToHex(-10, 300, 12.4)).toBe('#00ff0c')
  })
})

describe('HSL 转换', () => {
  it('红色转 HSL（h 0-360，s / l 0-100）', () => {
    const hsl = rgbToHsl(255, 0, 0)
    expect(hsl.h).toBe(0)
    expect(hsl.s).toBe(100)
    expect(hsl.l).toBe(50)
  })

  it('HSL 转回 HEX 保持稳定', () => {
    const hsl = hexToHsl('#9a5b33')!
    expect(hslToHex(hsl.h, hsl.s, hsl.l)).toBe('#9a5b33')
  })

  it('HSL 转 RGB', () => {
    expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 })
  })

  it('灰色饱和度为 0', () => {
    const hsl = rgbToHsl(128, 128, 128)
    expect(hsl.s).toBe(0)
  })
})

describe('对比度辅助', () => {
  it('浅色背景返回深色文字', () => {
    expect(readableTextColor('#ffffff')).toBe('#333333')
  })

  it('深色背景返回浅色文字', () => {
    expect(readableTextColor('#18191d')).toBe('#ffffff')
  })

  it('支持自定义前景色', () => {
    expect(readableTextColor('#ffffff', '#000000', '#ffffff')).toBe('#000000')
    expect(readableTextColor('#18191d', '#000000', '#ffffff')).toBe('#ffffff')
  })

  it('亮度使用 ew-color-picker 的 YIQ 值（0-255）', () => {
    expect(getColorBrightness('#ffffff')).toBe(255)
    expect(getColorBrightness('#000000')).toBe(0)
    expect(isDarkColor('#777777')).toBe(true)
  })
})
