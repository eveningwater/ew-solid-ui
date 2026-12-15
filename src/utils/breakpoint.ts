/** 断点名称 / Breakpoint names */
export type Breakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl'

/**
 * 全库统一的五档断点，与 grid.css / flex.css 的媒体查询一一对应。
 * 改这里必须同步改动对应 CSS 的 `@media (min-width: ...)`。
 * The five breakpoints shared across the library, matching the media queries in
 * grid.css / flex.css. Changing them requires updating those `@media` rules too.
 */
export const BREAKPOINTS: Record<Exclude<Breakpoint, 'base'>, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
}

/** 按顺序遍历的断点名 / Breakpoint names in ascending order */
export const BREAKPOINT_NAMES: Breakpoint[] = ['base', 'sm', 'md', 'lg', 'xl']

/**
 * 响应式取值：标量走原有内联路径，断点映射走 CSS 变量路径。
 * Responsive value: a scalar keeps the legacy inline path, while a breakpoint map goes through CSS variables.
 */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>