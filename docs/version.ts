import pkg from '../package.json'

/** 文档站展示的版本号，始终与根 package.json 同步 */
export const VERSION = pkg.version

/**
 * 核心组件数量（唯一口径）：等于 `src/components` 下的组件目录数，也等于中英文 README 组件表的行数。
 * 组件总览页的条目数会更多（含 pro / bits / charts 扩展包，以及日期区间等同一目录拆出的变体页面），
 * 那是「文档页面数」，不要混用。
 */
export const COMPONENT_COUNT = 85
