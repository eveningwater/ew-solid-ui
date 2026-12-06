import { isBoolean, isString } from "./utils";

/** 把 HTML 字符串转成首个元素节点（自动跳过空白文本节点） */
export function createElement<T extends HTMLElement = HTMLElement>(
  html: string
): T | null {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  return wrapper.firstElementChild as T | null;
}

/** 条件为真时返回模板字符串，否则返回空串 */
export function handleTemplate(condition?: boolean, template?: string): string {
  return isBoolean(condition) && condition && isString(template) && template
    ? template
    : "";
}
