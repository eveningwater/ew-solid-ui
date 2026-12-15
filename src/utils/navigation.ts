/**
 * 判断点击是否应交由业务路由处理：只有「左键 + 无修饰键」才算站内跳转，
 * 修饰键（新标签 / 新窗口 / 下载）与非左键一律放行给浏览器。
 * Whether a click should be routed by the consumer: only a plain left click counts as an
 * in-app navigation, while modifier keys (new tab / window / download) and other buttons
 * are left to the browser.
 */
export const shouldHandleNav = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey