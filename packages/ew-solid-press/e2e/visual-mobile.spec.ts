import { expect, test } from '@playwright/test'

test('视觉：375px 顶栏', async ({ page }) => {
  await page.goto('guide/getting-started/')
  await expect(page.locator('.ew-doc-nav')).toHaveScreenshot('nav-375.png')
})

test('视觉：375px 抽屉展开', async ({ page }) => {
  await page.goto('guide/getting-started/')
  await page.locator('.ew-doc-nav__menu').click()
  const drawer = page.locator('#ew-doc-mobile-menu')
  await expect(drawer).toBeVisible()
  await expect(drawer).toHaveScreenshot('drawer-375.png')
})