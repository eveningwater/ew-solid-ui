/** 把数字收敛到 [min, max] 区间 */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)
