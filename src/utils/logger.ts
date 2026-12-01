import { createConsoleLogger } from '@ew-color-picker/utils'

/**
 * 库内统一日志：带 [ew-solid-ui] 前缀与图标。
 * dev 默认按 isDev() 生效（宿主打包器替换 NODE_ENV 后判断），生产环境自动静默。
 */
export const logger = createConsoleLogger({ prefix: 'ew-solid-ui', timestamp: false })

/** 仅开发环境输出的告警 */
export const devWarn = (message: string) => logger.warn(message)