import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('拼接字符串并忽略空值', () => {
    expect(cn('a', 'b')).toBe('a b')
    expect(cn('a', null, undefined, false, '', 'b')).toBe('a b')
  })

  it('支持数字与数组', () => {
    expect(cn('a', 1, ['b', ['c']])).toBe('a 1 b c')
  })

  it('支持对象条件类名', () => {
    expect(cn('a', { b: true, c: false, d: 1 })).toBe('a b d')
  })
})
