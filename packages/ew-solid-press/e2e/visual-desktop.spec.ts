import { expect, test } from '@playwright/test'

test('视觉：桌面顶栏', async ({ page }) => {
  await page.goto('guide/getting-started/')
  await expect(page.locator('.ew-doc-nav')).toHaveScreenshot('nav-desktop.png')
})