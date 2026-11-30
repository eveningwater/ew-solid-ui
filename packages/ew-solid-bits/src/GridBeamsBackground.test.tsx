import { render } from '@solidjs/testing-library'
import { GridBeamsBackground } from './GridBeamsBackground'

describe('GridBeamsBackground', () => {
  it('渲染两条光束且对读屏隐藏', () => {
    const { container } = render(() => <GridBeamsBackground />)
    const host = container.querySelector('.ew-grid-beams') as HTMLElement
    expect(host.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('.ew-grid-beams__beam')).toHaveLength(2)
  })

  it('默认值：opacity 1、cell 48px、speed 14s、默认光束色', () => {
    const { container } = render(() => <GridBeamsBackground />)
    const host = container.querySelector('.ew-grid-beams') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('1')
    expect(host.style.getPropertyValue('--ew-grid-cell')).toBe('48px')
    expect(host.style.getPropertyValue('--ew-beam-speed')).toBe('14s')
    expect(host.style.getPropertyValue('--ew-beam-color')).toBe(
      'color-mix(in srgb, var(--ew-accent) 55%, transparent)',
    )
  })

  it('cell / speed / color / opacity 覆盖默认值', () => {
    const { container } = render(() => (
      <GridBeamsBackground cell={24} speed={5} color="rgba(0,0,0,0.2)" opacity={0.6} />
    ))
    const host = container.querySelector('.ew-grid-beams') as HTMLElement
    expect(host.style.getPropertyValue('opacity')).toBe('0.6')
    expect(host.style.getPropertyValue('--ew-grid-cell')).toBe('24px')
    expect(host.style.getPropertyValue('--ew-beam-speed')).toBe('5s')
    expect(host.style.getPropertyValue('--ew-beam-color')).toBe('rgba(0,0,0,0.2)')
  })

  it('fixed 时固定到视口，并合并外部 class', () => {
    const { container } = render(() => <GridBeamsBackground fixed class="page-bg" />)
    const host = container.querySelector('.ew-grid-beams') as HTMLElement
    expect(host.classList.contains('ew-bg--fixed')).toBe(true)
    expect(host.classList.contains('page-bg')).toBe(true)
  })
})
