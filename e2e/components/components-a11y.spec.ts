import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openDoc, type ComponentId } from './helpers'

/** 高风险组件文档页的 WCAG A/AA 扫描 */
const PAGES: ComponentId[] = [
  'button',
  'field',
  'tooltip',
  'popover',
  'dropdown',
  'select',
  'slider',
  'switch',
  'tabs',
  'modal',
  'drawer',
  'table',
  'upload',
  'carousel',
  'form',
  'calendar',
  'canvas',
  'loading-overlay',
  'control-panel',
  'rich-text-editor',
  'code-editor',
]

for (const id of PAGES) {
  test(`无障碍：/${id} 页面无 WCAG A/AA 违规`, async ({ page }) => {
    await openDoc(page, id)
    const { violations } = await new AxeBuilder({ page })
      // 只看示例区，避免把文档站页脚、代码高亮等外围 UI 的问题算进来
      .include('.doc-preview')
      .withTags(['wcag2a', 'wcag2aa'])
      // 文档示例刻意使用弱化的辅助文案，主题对比度单独治理；
      // 这里聚焦组件语义（角色、名称、状态、焦点顺序等）
      .disableRules(['color-contrast'])
      .analyze()

    // 直接把违规整理成可读列表，失败信息里能定位规则与节点
    const report = violations.map(
      violation =>
        `${violation.id} (${violation.impact}): ${violation.help} -> ${violation.nodes
          .map(node => node.target.join(' '))
          .join(' | ')}`,
    )
    expect(report).toEqual([])
  })
}