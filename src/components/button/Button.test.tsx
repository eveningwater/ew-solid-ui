import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Button } from './Button'

describe('Button', () => {
  it('渲染 children 文案', () => {
    const { getByText } = render(() => <Button>Save</Button>)
    expect(getByText('Save')).toBeTruthy()
  })

  it('点击时触发 onClick', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => <Button onClick={onClick}>Go</Button>)
    fireEvent.click(getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled 时不触发点击', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button disabled onClick={onClick}>
        Disabled
      </Button>
    ))
    fireEvent.click(getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('传 href 时渲染为链接并可点击', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button href="/docs" onClick={onClick}>
        Docs
      </Button>
    ))
    const link = getByRole('link')
    expect(link.getAttribute('href')).toBe('/docs')
    fireEvent.click(link)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('透传 aria-label 作为可访问名称', () => {
    const { getByRole } = render(() => <Button aria-label="关闭弹窗">×</Button>)
    expect(getByRole('button', { name: '关闭弹窗' })).toBeTruthy()
  })

  it('children 为纯文本时也会跟随 signal 更新', () => {
    const [label, setLabel] = createSignal('初始')
    const { getByRole } = render(() => (
      <Button onClick={() => setLabel('更新后')}>{label()}</Button>
    ))
    fireEvent.click(getByRole('button'))
    expect(getByRole('button').textContent).toContain('更新后')
  })

  it('class 变化时同步到根节点，并保留原有变体类名', async () => {    const [active, setActive] = createSignal(false)
    const { getByRole } = render(() => (
      <Button variant="ghost" class={`nav-link${active() ? ' is-active' : ''}`}>
        Nav
      </Button>
    ))
    const button = getByRole('button')

    expect(button.classList.contains('nav-link')).toBe(true)
    expect(button.classList.contains('is-active')).toBe(false)
    expect(button.classList.contains('ewcp-button--ghost')).toBe(true)

    setActive(true)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(true)
    expect(button.classList.contains('ewcp-button--ghost')).toBe(true)

    setActive(false)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(false)
    expect(button.classList.contains('nav-link')).toBe(true)
  })

  it('透传 mousedown 与 mouseenter 事件', () => {
    const onMouseDown = vi.fn()
    const onMouseEnter = vi.fn()
    const { getByRole } = render(() => (
      <Button onMouseDown={onMouseDown} onMouseEnter={onMouseEnter}>
        Hover
      </Button>
    ))
    const button = getByRole('button')
    fireEvent.mouseDown(button)
    fireEvent.mouseEnter(button)
    expect(onMouseDown).toHaveBeenCalledTimes(1)
    expect(onMouseEnter).toHaveBeenCalledTimes(1)
  })

  it('variant="text" 渲染无外观的文本按钮', () => {
    const { getByRole } = render(() => <Button variant="text">Text</Button>)
    expect(getByRole('button').classList.contains('ewcp-button--text')).toBe(true)
  })

  it('variant="plain" 直出原生 button，不引入宿主与内容包裹层', () => {
    const onClick = vi.fn()
    const { getByRole, container } = render(() => (
      <Button variant="plain" class="custom-cell" onClick={onClick}>
        Cell
      </Button>
    ))
    const button = getByRole('button', { name: 'Cell' }) as HTMLButtonElement

    expect(button.classList.contains('ew-btn-plain')).toBe(true)
    expect(button.classList.contains('custom-cell')).toBe(true)
    expect(button.getAttribute('type')).toBe('button')
    expect(container.querySelector('.ew-btn-host')).toBeNull()
    expect(container.querySelector('.ew-btn__content')).toBeNull()

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('variant="plain" 保留禁用、aria 与图标语义', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button variant="plain" disabled aria-label="关闭" onClick={onClick}>
        ×
      </Button>
    ))
    const button = getByRole('button', { name: '关闭' }) as HTMLButtonElement

    expect(button.disabled).toBe(true)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('variant="plain" 传 href 时直出原生链接', () => {
    const { getByRole, container } = render(() => (
      <Button variant="plain" href="/plain" target="_blank">
        Plain link
      </Button>
    ))
    const link = getByRole('link', { name: 'Plain link' })

    expect(link.getAttribute('href')).toBe('/plain')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.classList.contains('ew-btn-plain')).toBe(true)
    expect(container.querySelector('.ew-btn-host')).toBeNull()
  })
})
