/**
 * 模板工具统一复用 `@ew-color-picker/utils` 的 html 模块，
 * 这里只保留内部导入路径，避免各包重复实现转义与节点创建。
 * Template helpers come from the vendor `html` module; this file only keeps the
 * internal import path so escaping and node creation are not reimplemented.
 */
export {
  createElement,
  escapeAttribute,
  handleTemplate,
  toCssUrl,
} from "@ew-color-picker/utils";