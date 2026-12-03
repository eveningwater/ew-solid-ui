import type { DocsConfig } from '../types'

/** 仅用于类型推导，不做任何转换 */
export const defineDocsConfig = (config: DocsConfig): DocsConfig => config

export type { DocsConfig }