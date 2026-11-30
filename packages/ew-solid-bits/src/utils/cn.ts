/** 拼接类名，忽略假值（包内自足，不依赖 ew-solid-ui） */
export const cn = (...values: Array<string | false | null | undefined>): string =>
  values.filter(Boolean).join(' ')
