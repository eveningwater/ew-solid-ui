import { createConsoleLogger } from '@ew-color-picker/utils'

/**
 * 开发环境标记：Vite 会把 import.meta.env 静态注入，
 * 打成 CJS 时 import.meta 是空对象，用可选链兜底避免取属性报错
 */
const DEV = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV ?? false

/** 库内统一日志：带 [ew-solid-ui] 前缀与图标，prefix 由 logger 自己加方括号 */
export const logger = createConsoleLogger({ prefix: 'ew-solid-ui', timestamp: false, dev: DEV })

/**
 * 仅开发环境输出的告警。
 * utils 2.0.23 的产物把 isDev() 内联成了常量（ESM 恒 true、CJS 恒 false），
 * dev 参数因此不生效，这里按构建标记再兜一层，等上游修好后可直接去掉。
 */
export const devWarn = (message: string) => {
  if (DEV) logger.warn(message)
}