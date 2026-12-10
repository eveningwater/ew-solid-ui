/**
 * ew-solid-ui/bits —— 可选动效入口 / Optional effects entry
 *
 * 实现位于独立包 ew-solid-bits（零第三方依赖）。它属于按需扩展包，不随本包安装，
 * 用之前需要显式安装，并单独引入它的样式：
 * The implementation lives in the standalone ew-solid-bits package (no third-party deps).
 * It is an opt-in extension and does not ship with this package — install it explicitly and
 * import its styles separately:
 *
 * ```bash
 * pnpm add ew-solid-bits
 * ```
 * ```ts
 * import 'ew-solid-bits/styles.css'
 * ```
 */
export * from 'ew-solid-bits'