/**
 * vendor 组件的 class 前缀。
 * `dist/styles.css` 与 `src/styles/vendor/*` 里的选择器全部是 `.ewcp-*`，
 * 运行时实例化与 SSR 静态标记都必须带这个前缀，
 * 否则会退回 vendor 默认的 `ew-`，静态标记不命中任何样式。
 */
export const UI_PREFIX = 'ewcp-'

/**
 * 给 vendor 的 `renderStatic` 选项注入本库前缀。
 * 用法：`RawButton.renderStatic(withStaticPrefix({ text: '确定' }))`
 */
export const withStaticPrefix = <T extends object>(options: T): T & { prefix: string } => ({
  ...options,
  prefix: UI_PREFIX,
})