import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createJiti } from 'jiti'
import type { DocsConfig, ResolvedDocsConfig } from '../types'
import { resolveConfig } from './schema'

const CONFIG_FILES = [
  'ew-solid-press.config.ts',
  'ew-solid-press.config.mts',
  'ew-solid-press.config.js',
  'ew-solid-press.config.mjs',
  'ew-solid-press.config.cts',
  'ew-solid-press.config.cjs',
]

export interface LoadConfigOptions {
  /** 站点根目录 */
  root: string
  /** 显式指定的配置路径 */
  configFile?: string
}

export const findConfigFile = (root: string, configFile?: string): string => {
  if (configFile) {
    const target = resolve(root, configFile)
    if (!existsSync(target)) throw new Error(`[ew-solid-press] 找不到配置文件：${target}`)
    return target
  }
  for (const file of CONFIG_FILES) {
    const target = join(root, file)
    if (existsSync(target)) return target
  }
  throw new Error(
    `[ew-solid-press] 在 ${root} 下没有找到 ew-solid-press.config.ts，\n` +
      `  请创建配置文件，或通过 --config 指定路径。`,
  )
}

export const loadConfigFile = async (file: string): Promise<DocsConfig> => {
  const jiti = createJiti(import.meta.url, { interopDefault: true })
  const mod = (await jiti.import(file)) as DocsConfig | { default: DocsConfig }
  const config = 'default' in mod ? mod.default : mod
  if (!config) throw new Error(`[ew-solid-press] 配置文件没有默认导出：${file}`)
  return config
}

export const loadDocsConfig = async (options: LoadConfigOptions): Promise<ResolvedDocsConfig> => {
  const root = resolve(options.root)
  const file = findConfigFile(root, options.configFile)
  const raw = await loadConfigFile(file)
  return resolveConfig(raw, root)
}