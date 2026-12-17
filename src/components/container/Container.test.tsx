import { render } from '@solidjs/testing-library'
import { Container } from './Container'

describe('Container', () => {
  it('默认渲染 div 并写入 1180 / 16 的容器变量', () => {
    const { container } = render(() => <Container>内容</Container>)
    const el = container.firstElementChild as HTMLElement

    expect(el.tagName).toBe('DIV')
    expect(el.className).toContain('ew-container')
    expect(el.style.getPropertyValue('--ew-container-max-width')).toBe('1180px')
    expect(el.style.getPropertyValue('--ew-container-padding')).toBe('16px')
  })

  it('size / maxWidth / padding 生效，maxWidth 优先于 size', () => {
    const { container: sm } = render(() => <Container size="sm" />)
    expect((sm.firstElementChild as HTMLElement).style.getPropertyValue('--ew-container-max-width')).toBe('720px')

    const { container: full } = render(() => <Container size="full" padding={24} />)
    const fb = full.firstElementChild as HTMLElement
    expect(fb.style.getPropertyValue('--ew-container-max-width')).toBe('100%')
    expect(fb.style.getPropertyValue('--ew-container-padding')).toBe('24px')

    const { container: custom } = render(() => (
      <Container size="sm" maxWidth="1440px" padding="2rem" />
    ))
    const cb = custom.firstElementChild as HTMLElement
    expect(cb.style.getPropertyValue('--ew-container-max-width')).toBe('1440px')
    expect(cb.style.getPropertyValue('--ew-container-padding')).toBe('2rem')
  })

  it('as 切换语义标签', () => {
    const { container } = render(() => <Container as="section" aria-label="内容区" />)
    const el = container.firstElementChild as HTMLElement

    expect(el.tagName).toBe('SECTION')
    expect(el.getAttribute('aria-label')).toBe('内容区')
  })

  it('size="none" 是纯语义壳：不限最大宽度、不加内边距', () => {
    const { container } = render(() => <Container size="none" as="article" />)
    const el = container.firstElementChild as HTMLElement

    expect(el.tagName).toBe('ARTICLE')
    expect(el.classList.contains('ew-container--none')).toBe(true)
    expect(el.style.getPropertyValue('--ew-container-max-width')).toBe('100%')
    expect(el.style.getPropertyValue('--ew-container-padding')).toBe('0px')
  })
})