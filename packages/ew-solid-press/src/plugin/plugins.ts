import type { DocsPlugin, ResolvedDocsConfig, RouteRecord } from '../types'

const weight = { pre: 0, normal: 1, post: 2 } as const

/** 按 enforce 排序：pre → 默认 → post，同级保持声明顺序 */
export const sortPlugins = (plugins: DocsPlugin[] = []): DocsPlugin[] =>
  plugins
    .map((plugin, index) => ({ plugin, index }))
    .sort((a, b) => {
      const diff = weight[a.plugin.enforce ?? 'normal'] - weight[b.plugin.enforce ?? 'normal']
      return diff !== 0 ? diff : a.index - b.index
    })
    .map(item => item.plugin)

export const applyConfigResolved = (config: ResolvedDocsConfig): void => {
  for (const plugin of sortPlugins(config.plugins)) plugin.configResolved?.(config)
}

export const applyExtendRoutes = (config: ResolvedDocsConfig, routes: RouteRecord[]): RouteRecord[] =>
  sortPlugins(config.plugins).reduce<RouteRecord[]>(
    (list, plugin) => plugin.extendRoutes?.(list) ?? list,
    routes,
  )

export const applyTransformHtml = (config: ResolvedDocsConfig, html: string, path: string): string =>
  sortPlugins(config.plugins).reduce<string>(
    (value, plugin) => plugin.transformHtml?.(value, { path }) ?? value,
    html,
  )

export const runBuildStart = async (config: ResolvedDocsConfig): Promise<void> => {
  for (const plugin of sortPlugins(config.plugins)) await plugin.buildStart?.()
}

export const runBuildEnd = async (
  config: ResolvedDocsConfig,
  ctx: { outDir: string; routes: number },
): Promise<void> => {
  for (const plugin of sortPlugins(config.plugins)) await plugin.buildEnd?.(ctx)
}