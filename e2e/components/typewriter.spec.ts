import { expect, test, type Page } from '@playwright/test'
import { openDoc } from './helpers'

/** 按示例标题定位到对应区块 / Locates a demo section by its title */
const sectionOf = (page: Page, title: string) =>
  page.locator('.doc-demo').filter({ hasText: title })

test.describe('打字机 E2E', () => {
  test('受控示例自动打完并显示完成状态', async ({ page }) => {
    await openDoc(page, 'bits')

    const section = sectionOf(page, 'Controlled & imperative')
    await expect(section).toBeVisible()

    const text = section.locator('.ew-typewriter__text')
    await expect(text).toHaveText('Build interfaces with signals.', { timeout: 15_000 })
    await expect(section.getByText('Completed')).toBeVisible()
  })

  test('Pause 冻结文本，Resume 续打完成，Skip 立即显示全文', async ({ page }) => {
    await openDoc(page, 'bits')

    const section = sectionOf(page, 'Controlled & imperative')
    const text = section.locator('.ew-typewriter__text')
    await expect(text).toHaveText('Build interfaces with signals.', { timeout: 15_000 })

    await section.getByRole('button', { name: 'Replay', exact: true }).click()
    // 重播从头开始：先等到出现若干字符，再暂停 / Replay restarts, so wait for some characters then pause
    await expect.poll(async () => (await text.textContent())!.length).toBeGreaterThan(0)
    await section.getByRole('button', { name: 'Pause', exact: true }).click()

    const frozen = await text.textContent()
    expect(frozen!.length).toBeLessThan('Build interfaces with signals.'.length)
    await page.waitForTimeout(300)
    expect(await text.textContent()).toBe(frozen)

    await section.getByRole('button', { name: 'Resume', exact: true }).click()
    await expect(text).toHaveText('Build interfaces with signals.', { timeout: 15_000 })

    await section.getByRole('button', { name: 'Replay', exact: true }).click()
    await section.getByRole('button', { name: 'Skip', exact: true }).click()
    await expect(text).toHaveText('Build interfaces with signals.')
    await expect(section.getByText('Completed')).toBeVisible()
  })

  test('追加时续打，替换时从头重打', async ({ page }) => {
    await openDoc(page, 'bits')

    const section = sectionOf(page, 'Append & replace')
    const text = section.locator('.ew-typewriter__text')
    await expect(text).toHaveText('solid', { timeout: 10_000 })

    await section.getByRole('button', { name: 'Append', exact: true }).click()
    await expect(text).toHaveText('solid + signals', { timeout: 10_000 })

    await section.getByRole('button', { name: 'Replace', exact: true }).click()
    await expect(text).toHaveText('A brand new sentence.', { timeout: 10_000 })
  })
})