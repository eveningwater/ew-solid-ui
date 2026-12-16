/**
 * 判断点击是否应交由业务路由处理：只有「左键 + 无修饰键 + 非新窗口」才算站内跳转。
 * 修饰键（新标签 / 新窗口 / 下载）、非左键以及 target 指向其它窗口的链接一律放行给浏览器。
 * Whether a click should be routed by the consumer: only a plain left click that stays in the
 * same window counts as an in-app navigation. Modifier keys (new tab / window / download),
 * other buttons and links whose target points elsewhere are left to the browser.
 */
export const shouldHandleNav = (event: MouseEvent, target?: string) => {
  if (target && target !== '_self') return false
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}