import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { IconText } from './IconText'

describe('IconText', () => {
  it('渲染图标与文字，图标对读屏隐藏', () => {
    const { container } = render(() => (
      <IconText icon={<span class="probe-icon">★</span>}>已通过</IconText>
    ))
    const root = container.firstElementChild as HTMLElement
    const icon = root.querySelector('.ew-icon-text__icon') as HTMLElement

    expect(root.tagName).toBe('SPAN')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.querySelector('.probe-icon')).toBeTruthy()
    expect(root.querySelector('.ew-icon-text__label')?.textContent).toBe('已通过')
  })

  it('as 换渲染标签，size 输出字号类名，gap 写入 CSS 变量', () => {
    const { container } = render(() => (
      <IconText as="div" size="lg" gap={10} icon={<span>★</span>} class="probe">
        大号
      </IconText>
    ))
    const root = container.firstElementChild as HTMLElement

    expect(root.tagName).toBe('DIV')
    expect(root.classList.contains('ew-icon-text--lg')).toBe(true)
    expect(root.classList.contains('probe')).toBe(true)
    expect(root.style.getPropertyValue('--ew-icon-text-gap')).toBe('10px')
  })

  it('默认 md 不额外输出尺寸类名', () => {
    const { container } = render(() => <IconText icon={<span>★</span>}>默认</IconText>)
    const root = container.firstElementChild as HTMLElement

    expect(root.classList.contains('ew-icon-text--md')).toBe(false)
  })
})