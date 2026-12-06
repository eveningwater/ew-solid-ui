import { expect, test } from '@playwright/test'

test('桌面顶栏：菜单按钮隐藏，抽屉与遮罩不渲染', async ({ page }) => {
  await page.goto('guide/getting-started/')

  await expect(page.locator('.ew-doc-nav__menu')).toBeHidden()
  await expect(page.locator('#ew-doc-mobile-menu')).toHaveCount(0)
  await expect(page.locator('.ew-doc-menu-mask')).toHaveCount(0)
  await expect(page.locator('.ew-doc-body .ew-doc-sidebar')).toBeVisible()
})

test('桌面顶栏：分组导航悬停展开下拉', async ({ page }) => {
  await page.goto('guide/getting-started/')

  const group = page.locator('.ew-doc-nav__group').first()
  await expect(group.locator('.ew-doc-nav__dropdown')).toBeHidden()
  await group.locator('.ew-doc-nav__trigger').hover()
  await expect(group.locator('.ew-doc-nav__dropdown')).toBeVisible()
  await expect(group.locator('.ew-doc-nav__dropdown a').first()).toBeVisible()
})