import { expect, test } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

test.describe('滚动条 E2E', () => {
  test('拖动滑块时内容跟随滚动', async ({ page }) => {
    await openDoc(page, 'scrollbar')

    const box = firstPreview(page).locator('.ew-scrollbar').first()
    const wrap = box.locator('.ew-scrollbar__wrap')
    const thumb = box.locator('.ew-scrollbar__bar--vertical .ew-scrollbar__thumb')
    await expect(thumb).toBeVisible()
    expect(await wrap.evaluate(element => element.scrollTop)).toBe(0)

    const before = await thumb.boundingBox()
    expect(before).not.toBeNull()

    await page.mouse.move(before!.x + before!.width / 2, before!.y + before!.height / 2)
    await page.mouse.down()
    await page.mouse.move(
      before!.x + before!.width / 2,
      before!.y + before!.height / 2 + 50,
      { steps: 5 },
    )
    await page.mouse.up()

    expect(await wrap.evaluate(element => element.scrollTop)).toBeGreaterThan(0)
    const after = await thumb.boundingBox()
    expect(after!.y).toBeGreaterThan(before!.y + 20)
  })

  test('点击轨道把内容跳到对应位置', async ({ page }) => {
    await openDoc(page, 'scrollbar')

    const box = firstPreview(page).locator('.ew-scrollbar').first()
    const wrap = box.locator('.ew-scrollbar__wrap')
    const bar = box.locator('.ew-scrollbar__bar--vertical')
    await wrap.hover()

    const barBox = await bar.boundingBox()
    expect(barBox).not.toBeNull()

    // 点在轨道底部，滑块中心对齐指针后内容接近末尾
    // Click near the track end so the thumb centers there and the content nears the bottom
    await page.mouse.click(barBox!.x + barBox!.width / 2, barBox!.y + barBox!.height - 8)

    const { scrollTop, max } = await wrap.evaluate(element => ({
      scrollTop: element.scrollTop,
      max: element.scrollHeight - element.clientHeight,
    }))
    expect(max).toBeGreaterThan(0)
    expect(scrollTop).toBeGreaterThan(max * 0.7)
  })
})