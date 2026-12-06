import { expect, test } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

test.describe('组件行为 E2E', () => {
  test('Tooltip：hover 显示，移出后隐藏', async ({ page }) => {
    await openDoc(page, 'tooltip')
    const trigger = firstPreview(page).getByRole('button', { name: 'Top', exact: true })
    await trigger.hover()

    // 浮层挂到 body，用可见类名过滤，避免命中页面上其它未展开的 tooltip
    const visiblePopper = page.locator('.ew-tooltip-popper.ewcp-tooltip--visible')
    await expect(visiblePopper).toHaveCount(1)
    await expect(visiblePopper).toContainText('Top tooltip')

    await page.mouse.move(0, 0)
    await expect(page.locator('.ew-tooltip-popper.ewcp-tooltip--visible')).toHaveCount(0)
  })

  test('Popover：点击打开，点击外部关闭', async ({ page }) => {
    await openDoc(page, 'popover')
    const trigger = firstPreview(page).getByRole('button', { name: 'Click to view' })
    await trigger.click()

    const popper = page.locator('.ew-popover-popper.ewcp-tooltip--visible')
    await expect(popper).toHaveCount(1)
    await expect(popper).toContainText('Any JSX works here')

    await page.locator('.doc-page h1').first().click()
    await expect(page.locator('.ew-popover-popper.ewcp-tooltip--visible')).toHaveCount(0)
  })

  test('Dropdown：展开菜单并选中菜单项', async ({ page }) => {
    await openDoc(page, 'dropdown')
    const trigger = firstPreview(page).getByRole('button', { name: 'More actions' })
    await trigger.click()

    const menu = page.locator('.ew-dropdown-popper.ewcp-tooltip--visible').getByRole('menu')
    await expect(menu).toBeVisible()
    // 编辑 / 复制 / 删除，分割线不渲染为 menuitem
    await expect(menu.getByRole('menuitem')).toHaveCount(3)

    await menu.getByRole('menuitem', { name: 'Edit' }).click()
    await expect(page.locator('.ew-dropdown-popper.ewcp-tooltip--visible')).toHaveCount(0)
  })

  test('Select：展开选项、选中后回显并收起', async ({ page }) => {
    await openDoc(page, 'select')
    const host = firstPreview(page).locator('.ew-select-host').first()
    const trigger = host.getByRole('combobox')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const listbox = host.getByRole('listbox')
    await expect(listbox).toBeVisible()
    await expect(listbox.getByRole('option', { name: 'Archived (not selectable)' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await listbox.getByRole('option', { name: 'Visible to signed-in users' }).click()
    await expect(trigger).toContainText('Visible to signed-in users')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('Modal：打开、Esc 关闭并还原焦点', async ({ page }) => {
    await openDoc(page, 'modal')
    const openButton = firstPreview(page).getByRole('button', { name: 'Open modal' })
    await openButton.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('New work')
    await expect(dialog).toHaveAttribute('aria-modal', 'true')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(openButton).toBeFocused()
  })

  test('Drawer：按右侧滑入并可通过关闭按钮收起', async ({ page }) => {
    await openDoc(page, 'drawer')
    await firstPreview(page).getByRole('button', { name: 'Open drawer' }).click()

    const drawer = page.locator('.ew-drawer--right')
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText('Drawer title')

    await drawer.getByRole('button', { name: 'Close' }).click()
    await expect(drawer).toHaveCount(0)
  })

  test('Table：渲染表头与 5 行数据', async ({ page }) => {
    await openDoc(page, 'table')
    const table = firstPreview(page).locator('.ew-table').first()
    await expect(table.locator('thead th')).toHaveText(['Title', 'Status', 'Updated at'])
    await expect(table.locator('tbody tr')).toHaveCount(5)
    await expect(table.locator('tbody')).toContainText('Sample work 1')
    await expect(table.locator('tbody')).toContainText('Sample work 5')
  })

  test('Upload：选择文件后进入上传队列并完成', async ({ page }) => {
    await openDoc(page, 'upload')
    const preview = firstPreview(page)
    await preview.locator('input[type="file"]').first().setInputFiles({
      name: 'demo.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('ew-solid-ui'),
    })

    const item = preview.locator('.ew-upload__item').first()
    await expect(item).toContainText('demo.txt')
    // customRequest 900ms 后 resolve，最终状态行切换为已完成
    await expect(item).toHaveClass(/ew-upload__item--done/)
  })

  test('Carousel：下一张按钮切换指示点', async ({ page }) => {
    await openDoc(page, 'carousel')
    const carousel = firstPreview(page).locator('.ew-carousel').first()
    // 悬停暂停自动播放，保证断言期间指示点不被定时器改动
    await carousel.hover()

    const dots = carousel.getByRole('tab')
    await expect(dots).toHaveCount(3)
    const current = await dots.evaluateAll(list =>
      list.findIndex(dot => dot.getAttribute('aria-selected') === 'true'),
    )

    await carousel.getByRole('button', { name: 'Next slide' }).click()
    await expect(dots.nth((current + 1) % 3)).toHaveAttribute('aria-selected', 'true')
  })

  test('Form：提交触发校验，填好后提交通过', async ({ page }) => {
    await openDoc(page, 'form')
    const preview = firstPreview(page)
    await preview.getByRole('button', { name: 'Submit' }).click()

    const errors = preview.locator('.ew-form-item__error')
    await expect(errors).toHaveCount(2)
    await expect(preview).toContainText('Please enter a title')
    await expect(preview).toContainText('Please enter an email')

    await preview.getByPlaceholder('Please enter a title').fill('Hello')
    await preview.getByPlaceholder('name@example.com').fill('hello@example.com')
    await preview.getByRole('button', { name: 'Submit' }).click()
    await expect(errors).toHaveCount(0)
  })

  test('Calendar：点击日期格更新选中值', async ({ page }) => {
    await openDoc(page, 'calendar')
    const preview = firstPreview(page)
    await expect(preview).toContainText('2026-11-29')

    const day15 = preview.locator('.ew-calendar__day').filter({ hasText: /^15$/ })
    await expect(day15).toHaveCount(1)
    await day15.click()

    await expect(preview.locator('.ew-calendar__cell--selected')).toContainText('15')
    await expect(preview).toContainText('2026-11-15')
  })
})