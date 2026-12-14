import { isString } from '@ew-color-picker/utils'
import type { JSX } from 'solid-js'

/** 把样式对象序列化为 CSS 文本，驼峰属性名转成连字符 / Serialize a style object into CSS text, converting camelCase keys to dashed ones */
export const toStyleText = (style: JSX.CSSProperties) =>
  Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`)}:${value};`)
    .join('')

/**
 * 合并内置样式与用户 style：字符串追加在内置样式之后，对象直接展开且用户值优先。
 * Merge built-in styles with the user style: a string is appended after the built-in rules,
 * an object is spread with the user values taking precedence.
 */
export const mergeStyle = (
  base: JSX.CSSProperties,
  style?: JSX.CSSProperties | string,
): JSX.CSSProperties | string => {
  if (!style) return base
  if (isString(style)) return `${toStyleText(base)}${style}`
  // 显式 undefined 视为未设置，保留内置样式，避免 <Flex style={{ display: undefined }}> 丢布局
  // An explicit undefined counts as unset so the built-in rule survives, e.g. <Flex style={{ display: undefined }}> keeps its layout
  const merged: JSX.CSSProperties = { ...base }
  for (const [key, value] of Object.entries(style)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value
  }
  return merged
}