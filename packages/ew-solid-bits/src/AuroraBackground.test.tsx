import { render } from '@solidjs/testing-library'
import { AuroraBackground } from './AuroraBackground'

describe('AuroraBackground', () => {
  it('渲染三个光斑且对读屏隐藏', () => {
    const { container } = render(() => <AuroraBackground />)
    const host = container.querySelector('.ew-aurora') as HTMLElement
    expect(host.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('.ew-aurora__blob')).toHaveLength(3)
    expect(host.classList.contains('ew-bg')).toBe(true)
  })

  it('默认值：opacity 1、speed 20s、blur 70px、三个主题色', () => {
    const { container } = render(() => <AuroraBackground />)
    const host = container.querySelector('.ew-aurora') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('1')
    expect(host.style.getPropertyValue('--ew-aurora-speed')).toBe('20s')
    expect(host.style.getPropertyValue('--ew-aurora-blur')).toBe('70px')
    expect(host.style.getPropertyValue('--ew-aurora-c1')).toBe('var(--ew-accent)')
    expect(host.style.getPropertyValue('--ew-aurora-c2')).toBe('var(--ew-ok)')
    expect(host.style.getPropertyValue('--ew-aurora-c3')).toBe('var(--ew-warn)')
  })

  it('opacity / speed / blur / colors 覆盖默认值', () => {
    const { container } = render(() => (
      <AuroraBackground opacity={0.4} speed={8} blur={40} colors={['#111', '#222', '#333']} />
    ))
    const host = container.querySelector('.ew-aurora') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('0.4')
    expect(host.style.getPropertyValue('--ew-aurora-speed')).toBe('8s')
    expect(host.style.getPropertyValue('--ew-aurora-blur')).toBe('40px')
    expect(host.style.getPropertyValue('--ew-aurora-c1')).toBe('#111')
    expect(host.style.getPropertyValue('--ew-aurora-c2')).toBe('#222')
    expect(host.style.getPropertyValue('--ew-aurora-c3')).toBe('#333')
  })

  it('fixed 时固定到视口，并合并外部 class', () => {
    const { container } = render(() => <AuroraBackground fixed class="hero-bg" />)
    const host = container.querySelector('.ew-aurora') as HTMLElement
    expect(host.classList.contains('ew-bg--fixed')).toBe(true)
    expect(host.classList.contains('hero-bg')).toBe(true)
  })
})
