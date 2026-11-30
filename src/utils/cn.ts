/** class 合并工具：纯函数，不依赖任何框架 */

export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | Record<string, unknown>
  | ClassValue[]

/**
 * 合并任意形式的 class 值：
 * - 字符串 / 数字直接拼入
 * - 对象取 truthy 的 key
 * - 数组递归展开
 * - null / undefined / false 忽略
 */
export function cn(...values: ClassValue[]): string {
  const result: string[] = []

  const walk = (value: ClassValue): void => {
    if (value === null || value === undefined || value === false) return
    if (typeof value === 'string') {
      if (value) result.push(value)
      return
    }
    if (typeof value === 'number') {
      result.push(String(value))
      return
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item)
      return
    }
    if (typeof value === 'object') {
      for (const [key, enabled] of Object.entries(value)) {
        if (enabled) result.push(key)
      }
    }
  }

  for (const value of values) walk(value)
  return result.join(' ')
}
