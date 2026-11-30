import { describe, expect, it } from 'vitest'
import { buildPageItems, getTotalPages } from './range'

describe('getTotalPages', () => {
  it('向上取整', () => {
    expect(getTotalPages(100, 10)).toBe(10)
    expect(getTotalPages(101, 10)).toBe(11)
  })

  it('空数据与非法参数至少 1 页', () => {
    expect(getTotalPages(0, 10)).toBe(1)
    expect(getTotalPages(10, 0)).toBe(1)
    expect(getTotalPages(Number.NaN, 10)).toBe(1)
  })
})

describe('buildPageItems', () => {
  it('页数不多时全部展示', () => {
    expect(buildPageItems({ page: 1, totalPages: 5 })).toEqual([1, 2, 3, 4, 5])
    expect(buildPageItems({ page: 4, totalPages: 7 })).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('中间页两侧省略号', () => {
    expect(buildPageItems({ page: 5, totalPages: 12 })).toEqual([
      1,
      'left-ellipsis',
      4,
      5,
      6,
      'right-ellipsis',
      12,
    ])
  })

  it('靠前时只保留右侧省略号', () => {
    expect(buildPageItems({ page: 2, totalPages: 12 })).toEqual([
      1,
      2,
      3,
      'right-ellipsis',
      12,
    ])
  })

  it('靠后时只保留左侧省略号', () => {
    expect(buildPageItems({ page: 11, totalPages: 12 })).toEqual([
      1,
      'left-ellipsis',
      10,
      11,
      12,
    ])
  })

  it('页码越界会被收敛', () => {
    expect(buildPageItems({ page: 99, totalPages: 12 })).toEqual([
      1,
      'left-ellipsis',
      11,
      12,
    ])
    expect(buildPageItems({ page: 0, totalPages: 12 })[0]).toBe(1)
  })

  it('siblingCount 可调', () => {
    expect(buildPageItems({ page: 6, totalPages: 20, siblingCount: 2 })).toEqual([
      1,
      'left-ellipsis',
      4,
      5,
      6,
      7,
      8,
      'right-ellipsis',
      20,
    ])
  })
})
