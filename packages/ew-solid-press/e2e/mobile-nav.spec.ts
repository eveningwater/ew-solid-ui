import { expect, test } from '@playwright/test'

const DOC = 'guide/getting-started/'

test('文档页：汉堡打开抽屉，遮罩与 Esc 都能关闭', async ({ page }) => {
  await page.goto(DOC)
  const toggle = page.locator('.ew-doc-nav__menu')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toHaveAttribute('aria-controls', 'ew-doc-mobile-menu')

  await toggle.click()
  const drawer = page.locator('#ew-doc-mobile-menu')
  await expect(drawer).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(drawer.locator('.ew-doc-mobile-menu__nav')).toBeVisible()
  await expect(drawer.locator('.ew-doc-sidebar')).toBeVisible()
  // 抽屉打开时锁住页面滚动
  await expect(page.locator('html')).toHaveClass(/ew-doc-menu-locked/)

  // 点抽屉右侧的遮罩区域（抽屉宽 min(84vw, 320px)，375px 下为 315px）
  await page.locator('.ew-doc-menu-mask').click({ position: { x: 360, y: 200 } })
  await expect(drawer).toHaveCount(0)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('html')).not.toHaveClass(/ew-doc-menu-locked/)

  await toggle.click()
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
})

test('首页：抽屉用导航分组撑起，点击链接后自动关闭', async ({ page }) => {
  await page.goto('./')
  await page.locator('.ew-doc-nav__menu').click()
  const drawer = page.locator('#ew-doc-mobile-menu')
  await expect(drawer).toBeVisible()
  // 首页 showSidebar=false：抽屉里只有导航，没有侧栏
  await expect(drawer.locator('.ew-doc-sidebar')).toHaveCount(0)

  const group = drawer.locator('.ew-doc-mobile-menu__group').first()
  await expect(group).toBeVisible()
  await group.locator('summary').click()
  await group.locator('.ew-doc-mobile-menu__link').first().click()

  await expect(drawer).toHaveCount(0)
  await expect(page).toHaveURL(/guide\/getting-started/)
})

test('375px 顶栏：标题单行省略，语言入口显示「中 / EN」', async ({ page }) => {
  await page.goto(DOC)
  // getClientRects 只有 1 个矩形说明标题没有折行（ellipsis 生效）
  const lines = await page
    .locator('.ew-doc-nav__brand span')
    .evaluate(element => element.getClientRects().length)
  expect(lines).toBe(1)

  await expect(page.locator('.ew-doc-nav__locale-full')).toBeHidden()
  await expect(page.locator('.ew-doc-nav__locale-short')).toBeVisible()
  await expect(page.locator('.ew-doc-nav__locale-short')).toHaveText(/^(中|EN)$/)
})