import { render } from '@solidjs/testing-library'
import { Icon } from './Icon'

describe('Icon', () => {
  it('按 name 渲染出路径节点', () => {
    const { container } = render(() => <Icon name="check" />)
    const svg = container.querySelector('svg')
    expect(svg).toBeTruthy()
    expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0)
  })

  it('默认对读屏隐藏，提供 ariaLabel 时作为可访问名称', () => {
    const hidden = render(() => <Icon name="close" />)
    const svg = hidden.container.querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')

    const labeled = render(() => <Icon name="close" ariaLabel="关闭" />)
    const img = labeled.getByRole('img', { name: '关闭' })
    expect(img.getAttribute('aria-hidden')).toBeNull()
  })

  it('size 为数字时直接用作宽高，预设尺寸同理', () => {
    const { container: numeric } = render(() => <Icon name="plus" size={30} />)
    expect(numeric.querySelector('svg')?.getAttribute('width')).toBe('30')

    const { container: preset } = render(() => <Icon name="plus" size="lg" />)
    expect(preset.querySelector('svg')?.getAttribute('width')).toBe('24')
  })
})
