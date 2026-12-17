import { render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { Icon, registerIcon, unregisterIcon } from './Icon'

describe('Icon', () => {
  it('paths 直接渲染自定义图形，无需注册', () => {
    const { container } = render(() => (
      <Icon paths={['M2 12c4-6 16-6 20 0', { tag: 'circle', cx: 12, cy: 12, r: 2 }]} />
    ))
    const svg = container.querySelector('svg')
    expect(svg?.querySelectorAll('path').length).toBe(1)
    expect(svg?.querySelectorAll('circle').length).toBe(1)
    // 自定义图形按描边渲染 / Custom shapes render as strokes
    expect(svg?.getAttribute('stroke')).toBe('currentColor')
    expect(svg?.getAttribute('fill')).toBe('none')
  })

  it('自定义图形支持 fillRule 与 clipRule', () => {
    const { container } = render(() => (
      <Icon
        paths={[
          {
            tag: 'path',
            d: 'M2 2h20v20H2z M8 8h8v8H8z',
            fillRule: 'evenodd',
            clipRule: 'evenodd',
          },
        ]}
      />
    ))
    const path = container.querySelector('path')
    expect(path?.getAttribute('fill-rule')).toBe('evenodd')
    expect(path?.getAttribute('clip-rule')).toBe('evenodd')

    const plain = render(() => <Icon paths={['M2 12h20']} />)
    expect(plain.container.querySelector('path')?.hasAttribute('fill-rule')).toBe(false)
  })

  it('registerIcon 注册后可按 name 渲染，unregisterIcon 后移除', () => {
    registerIcon('bird-test', ['M4 18c6-10 10-10 16 0'])
    const registered = render(() => <Icon name="bird-test" />)
    expect(registered.container.querySelectorAll('path').length).toBe(1)

    unregisterIcon('bird-test')
    const removed = render(() => <Icon name="bird-test" />)
    expect(removed.container.querySelectorAll('path').length).toBe(0)
  })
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

  it('装饰插画支持分组与多种图形节点', () => {
    const { container } = render(() => (
      <Icon name="console-illustration" viewBox="0 0 960 260" />
    ))
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('viewBox')).toBe('0 0 960 260')
    expect(svg?.querySelectorAll('g').length).toBe(4)
    expect(svg?.querySelectorAll('rect').length).toBeGreaterThan(0)
    expect(svg?.querySelectorAll('line').length).toBeGreaterThan(0)
    expect(svg?.querySelectorAll('polyline').length).toBe(1)
    expect(svg?.querySelector('.ew-icon-illustration__accent')).toBeTruthy()
  })

  it('品牌图标按实心填充渲染，不描边', () => {
    const { container } = render(() => <Icon name="github" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('fill')).toBe('currentColor')
    expect(svg?.getAttribute('stroke')).toBe('none')
    expect(svg?.querySelectorAll('path').length).toBe(1)
  })

  it('多色插画取注册表视口与默认尺寸，根节点不参与着色', () => {
    const { container } = render(() => <Icon name="upload-picture" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('viewBox')).toBe('0 0 115 84')
    expect(svg?.getAttribute('height')).toBe('84')
    expect(svg?.getAttribute('width')).toBe('115')
    expect(svg?.getAttribute('stroke')).toBe('none')
    expect(svg?.getAttribute('stroke-width')).toBeNull()
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
    expect(svg?.querySelectorAll('rect').length).toBe(3)
  })

  it('多色插画按 size 等比缩放、保留节点样式并作为可访问图片', () => {
    const { container } = render(() => (
      <Icon name="upload-picture" size={120} ariaLabel="拖拽上传" />
    ))
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('height')).toBe('120')
    expect(svg?.getAttribute('width')).toBe('164')
    expect(svg?.getAttribute('role')).toBe('img')
    expect(svg?.getAttribute('aria-label')).toBe('拖拽上传')

    const card = svg?.querySelector('rect')
    expect(card?.getAttribute('fill')).toBe('#9CE5ED')
    expect(card?.getAttribute('transform')).toBe('rotate(-22.7338 0 17.0742)')
  })

  it('线性图标的呈现属性保持原样', () => {
    const { container } = render(() => <Icon name="trash" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg?.getAttribute('stroke')).toBe('currentColor')
    expect(svg?.getAttribute('stroke-width')).toBe('1.75')
    expect(svg?.querySelector('path')?.getAttribute('fill')).toBeNull()
  })

  it('0.0.12 新增的工具 / 打击类图标都能渲染出路径', () => {
    const names = ['bullet', 'shot', 'sledge', 'tape', 'glass-pane'] as const
    for (const name of names) {
      const { container } = render(() => <Icon name={name} />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
      expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0)
    }
  })

  it('0.0.13 新增的音乐类图标都能渲染出路径', () => {
    const names = ['music', 'disc', 'waveform'] as const
    for (const name of names) {
      const { container } = render(() => <Icon name={name} />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
      expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0)
    }
  })

  it('0.0.13 新增的语义图标都能渲染出路径', () => {
    const names = ['bulb', 'book', 'graduation-cap', 'puzzle', 'flame', 'trophy'] as const
    for (const name of names) {
      const { container } = render(() => <Icon name={name} />)
      const svg = container.querySelector('svg')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24')
      expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0)
    }
  })

  it('未知图标名在开发期只提示一次，不再静默空白', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    render(() => <Icon name="definitely-not-an-icon" />)
    expect(warn.mock.calls.flat().join(' ')).toContain('definitely-not-an-icon')

    warn.mockClear()
    render(() => <Icon name="definitely-not-an-icon" />)
    expect(warn).not.toHaveBeenCalled()

    warn.mockRestore()
  })
})
