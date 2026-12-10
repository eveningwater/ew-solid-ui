/**
 * `@ew-color-picker/theme` 原样转出 / Pass-through of @ew-color-picker/theme
 *
 * 本库自带的 ThemeSwitcher 是 Solid 版自有 UI（圆点 / 标签页 / 下拉 + 自定义取色），
 * 底层仍走 vendor 的 manager 与 deriveTokens；如果更想直接用 vendor 的三种形态
 * （panel / tabs / select），从这里拿即可，不需额外安装依赖。
 * The built-in ThemeSwitcher is a Solid UI of our own on top of the vendor manager and
 * deriveTokens. To use the vendor's own panel / tabs / select forms instead, import from
 * this entry — no extra dependency install is needed.
 *
 * 单独放在子路径 `ew-solid-ui/theme/vendor`：三种形态各自带 UI 依赖（select / tabs / switch），
 * 放在根入口会让不用 vendor 形态的产物也把它们打进去。
 * Kept on its own `ew-solid-ui/theme/vendor` sub-path: every variant ships UI deps
 * (select / tabs / switch) that the main entry must not pull in for everyone.
 *
 * 用法 / Usage:
 * ```ts
 * import { createThemePanel } from 'ew-solid-ui/theme/vendor'
 *
 * const panel = createThemePanel({ el: '#theme', locale: 'zh' })
 * ```
 * vendor 形态的样式依赖 `.ewcp-theme-scope` 作用域类，给挂载点加上即可
 * （`ew-solid-ui/styles.css` 里已包含这份样式）。
 * The vendor UI styles live under the `.ewcp-theme-scope` class; add it to the mount
 * point (that CSS already ships in `ew-solid-ui/styles.css`).
 */

// 状态、token 与颜色工具，不含任何 UI / State, tokens and color helpers without any UI
export * from '@ew-color-picker/theme/core'
// 三种形态各自独立入口，按需选一个即可 / Each variant has its own entry, pick what you need
export { createThemePanel } from '@ew-color-picker/theme/panel'
export { createThemeTabs } from '@ew-color-picker/theme/tabs'
export { createThemeSelect } from '@ew-color-picker/theme/select'
// 需要按 variant 动态切换形态时再用主入口 / Use the main entry when the variant is dynamic
export { createThemeSwitcher } from '@ew-color-picker/theme'