import { expect, test } from '@playwright/test'
import { firstPreview, openDoc, switchTheme, waitForStableRendering } from './helpers'

interface VisualCase {
  id: Parameters<typeof openDoc>[1]
  name: string
  /** modal 浮层挂在 body，需要单独截取弹窗本身 */
  modal?: boolean
}

const CASES: VisualCase[] = [
  { id: 'button', name: 'button' },
  { id: 'field', name: 'input' },
  { id: 'select', name: 'select' },
  { id: 'modal', name: 'modal', modal: true },
  { id: 'table', name: 'table' },
]

for (const item of CASES) {
  for (const theme of ['light', 'dark'] as const) {
    test(`视觉：${item.name} / ${theme}`, async ({ page }) => {
      await openDoc(page, item.id)
      if (theme === 'dark') await switchTheme(page, '墨夜')

      if (item.modal) {
        await firstPreview(page).getByRole('button', { name: 'Open modal' }).click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await waitForStableRendering(page)
        await expect(dialog).toHaveScreenshot(`${item.name}-${theme}.png`)
      } else {
        const preview = firstPreview(page)
        await expect(preview).toBeVisible()
        await waitForStableRendering(page)
        await expect(preview).toHaveScreenshot(`${item.name}-${theme}.png`)
      }
    })
  }
}