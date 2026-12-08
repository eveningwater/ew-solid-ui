import { render } from '@solidjs/testing-library'
import { Kbd } from './Kbd'

describe('Kbd', () => {
  it('单个按键渲染原生 kbd，并透传 aria-label 与 class', () => {
    const { container } = render(() => (
      <Kbd aria-label="Escape key" class="cell">Esc</Kbd>
    ))

    const kbd = container.querySelector('kbd') as HTMLElement
    expect(kbd.tagName).toBe('KBD')
    expect(kbd.textContent).toBe('Esc')
    expect(kbd.getAttribute('aria-label')).toBe('Escape key')
    expect(kbd.classList.contains('ew-kbd__key')).toBe(true)
    expect(kbd.classList.contains('cell')).toBe(true)
  })

  it('组合键渲染多个键帽与分隔符，可访问名称默认拼接', () => {
    const { container } = render(() => <Kbd keys={['⌘', 'K']} />)

    const group = container.querySelector('[role="group"]') as HTMLElement
    expect(group.classList.contains('ew-kbd')).toBe(true)
    expect(group.getAttribute('aria-label')).toBe('⌘ + K')
    expect(container.querySelectorAll('kbd')).toHaveLength(2)
    expect(container.querySelector('.ew-kbd__sep')?.textContent).toBe('+')
  })

  it('支持自定义分隔符与 aria-label', () => {
    const { container } = render(() => (
      <Kbd keys={['⌘/Ctrl', 'drag']} separator="/" aria-label="Hold Command or Control and drag" />
    ))

    const group = container.querySelector('[role="group"]') as HTMLElement
    expect(group.getAttribute('aria-label')).toBe('Hold Command or Control and drag')
    expect(container.querySelectorAll('.ew-kbd__sep')[0].textContent).toBe('/')
  })

  it('size="sm" 缩小键帽尺寸', () => {
    const { container } = render(() => (
      <div>
        <Kbd keys={['W', 'A', 'S', 'D']} size="sm" />
        <Kbd size="sm">Enter</Kbd>
      </div>
    ))

    expect(container.querySelector('.ew-kbd')?.classList.contains('ew-kbd--sm')).toBe(true)
    expect(container.querySelector('.ew-kbd__key--sm')?.textContent).toBe('Enter')
  })
})