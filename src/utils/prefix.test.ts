import { describe, expect, it } from 'vitest'
import { Button } from '@ew-color-picker/button'
import { Checkbox } from '@ew-color-picker/checkbox'
import { Input } from '@ew-color-picker/input'
import { Select } from '@ew-color-picker/select'
import { UI_PREFIX, withStaticPrefix } from './prefix'

describe('SSR 静态标记前缀', () => {
  it('vendor 默认前缀是 ew-，与本库的 .ewcp-* 样式不一致', () => {
    expect(UI_PREFIX).toBe('ewcp-')
    expect(Button.renderStatic({ text: '确定' })).toContain('class="ew-button')
    expect(Input.renderStatic({ value: 'abc' })).toContain('class="ew-input')
  })

  it('withStaticPrefix 注入 ewcp-，静态标记命中本库样式', () => {
    const button = Button.renderStatic(withStaticPrefix({ text: '确定' }))
    expect(button).toContain('class="ewcp-button')
    expect(button).not.toContain('class="ew-button')

    const input = Input.renderStatic(withStaticPrefix({ value: 'abc' }))
    expect(input).toContain('class="ewcp-input')
    expect(input).not.toContain('class="ew-input')

    const checkbox = Checkbox.renderStatic(withStaticPrefix({ label: '同意' }))
    expect(checkbox).toContain('class="ewcp-checkbox')
    expect(checkbox).not.toContain('class="ew-checkbox')

    const select = Select.renderStatic(
      withStaticPrefix({ items: [{ label: '公开', value: 'public' }], value: 'public' }),
    )
    expect(select).toContain('class="ewcp-select')
    expect(select).not.toContain('class="ew-select')
  })
})