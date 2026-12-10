import type { JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'

/**
 * 取出可直接写进 SSR 静态标记的纯文本。
 * 富节点（图标、组件）无法序列化成字符串，返回空串，客户端挂载后由 vendor 实例补齐。
 */
export const staticText = (children: JSX.Element): string => {
  if (isString(children)) return children
  if (isNumber(children)) return String(children)
  return ''
}