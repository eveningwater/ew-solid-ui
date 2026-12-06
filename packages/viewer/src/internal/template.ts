import { isBoolean, isString } from "./utils";

/** 把 HTML 字符串转成首个元素节点（自动跳过空白文本节点） */
export function createElement<T extends HTMLElement = HTMLElement>(
  html: string
): T | null {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  return wrapper.firstElementChild as T | null;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** 转义插入 HTML 属性的动态文本，避免引号闭合后注入属性或节点 */
export function escapeAttribute(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/** 把地址包装成 CSS url()，由 JSON 负责转义引号与反斜杠，避免逃出字符串 */
export function toCssUrl(value: string): string {
  return `url(${JSON.stringify(value)})`;
}

/** 条件为真时返回模板字符串，否则返回空串 */
export function handleTemplate(condition?: boolean, template?: string): string {
  return isBoolean(condition) && condition && isString(template) && template
    ? template
    : "";
}
