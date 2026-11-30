import { render } from '@solidjs/testing-library'
import { BorderBeam } from './BorderBeam'

describe('BorderBeam', () => {
  it('渲染内容与流光环', () => {
    const { container, getByText } = render(() => <BorderBeam>内容</BorderBeam>)
    expect(getByText('内容')).toBeTruthy()
    expect(container.querySelector('.ew-border-beam__ring')).toBeTruthy()
  })

  it('默认样式变量与圆角', () => {
    const { container } = render(() => <BorderBeam />)
    const root = container.querySelector('.ew-border-beam') as HTMLElement
    expect(root.style.getPropertyValue('--ew-border-beam-span')).toBe('120deg')
    expect(root.style.getPropertyValue('--ew-border-beam-duration')).toBe('6s')
    expect(root.style.getPropertyValue('--ew-border-beam-width')).toBe('1px')
    expect(root.style.getPropertyValue('--ew-border-beam-color')).toBe('var(--ew-accent)')
    expect(root.style.borderRadius).toBe('12px')
  })

  it('自定义颜色 / 时长 / 跨度 / 厚度 / 圆角', () => {
    const { container } = render(() => (
      <BorderBeam color="#ff0055" duration={3} size={90} width={2} radius={20} />
    ))
    const root = container.querySelector('.ew-border-beam') as HTMLElement
    expect(root.style.getPropertyValue('--ew-border-beam-color')).toBe('#ff0055')
    expect(root.style.getPropertyValue('--ew-border-beam-duration')).toBe('3s')
    expect(root.style.getPropertyValue('--ew-border-beam-span')).toBe('90deg')
    expect(root.style.getPropertyValue('--ew-border-beam-width')).toBe('2px')
    expect(root.style.borderRadius).toBe('20px')
  })

  it('active={false} 时不渲染流光环', () => {
    const { container } = render(() => <BorderBeam active={false}>内容</BorderBeam>)
    expect(container.querySelector('.ew-border-beam__ring')).toBeNull()
  })

  it('合并外部 class', () => {
    const { container } = render(() => <BorderBeam class="custom" />)
    expect(container.querySelector('.ew-border-beam')?.classList.contains('custom')).toBe(true)
  })
})
