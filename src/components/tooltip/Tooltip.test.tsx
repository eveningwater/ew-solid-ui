import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { Tooltip } from './Tooltip'

describe('Tooltip', () => {
  it('渲染触发元素', () => {
    const { container } = render(() => (
      <Tooltip content="提示文案">
        <button>触发</button>
      </Tooltip>
    ))

    screen.getByText('触发')
    expect(container.querySelector('.ew-tooltip')).toBeTruthy()
  })

  it('hostClass 与 hostStyle 作用于宿主 span', () => {
    const { container } = render(() => (
      <Tooltip content="提示" hostClass="tb-host" hostStyle={{ display: 'contents' }}>
        <button>触发</button>
      </Tooltip>
    ))

    const host = container.firstElementChild as HTMLElement
    expect(host.className).toContain('tb-host')
    expect(host.style.display).toBe('contents')
  })

  it('悬停时显示提示内容', () => {
    const { container } = render(() => (
      <Tooltip content="提示文案">
        <button>触发</button>
      </Tooltip>
    ))

    fireEvent.mouseEnter(container.firstElementChild as HTMLElement)

    expect(screen.getByRole('tooltip').textContent).toContain('提示文案')
  })

  it('受控 visible=false 时悬停不显示', () => {
    const { container } = render(() => (
      <Tooltip content="提示文案" visible={false}>
        <button>触发</button>
      </Tooltip>
    ))

    fireEvent.mouseEnter(container.firstElementChild as HTMLElement)

    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('受控 visible=true 时直接显示', () => {
    render(() => (
      <Tooltip content="受控提示" visible>
        <button>触发</button>
      </Tooltip>
    ))

    expect(screen.getByRole('tooltip').textContent).toContain('受控提示')
  })

  it('kbd 在内容右侧渲染快捷键徽标', () => {
    const { container } = render(() => (
      <Tooltip content="Fly off" kbd="F" visible>
        <button>触发</button>
      </Tooltip>
    ))

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toContain('Fly off')
    expect(tooltip.querySelector('.ew-tooltip__kbd')?.textContent).toBe('F')
    expect(container.querySelector('.ew-tooltip')).toBeTruthy()
  })

  it('click 触发时外部点击与 Esc 都能关闭', async () => {
    render(() => (
      <Tooltip content="点击提示" trigger="click">
        <button>触发</button>
      </Tooltip>
    ))

    const popper = () => document.querySelector('.ewcp-tooltip') as HTMLElement
    fireEvent.click(screen.getByText('触发'))
    expect(popper().classList.contains('ewcp-tooltip--visible')).toBe(true)

    // happy-dom 没有布局，坐标给到远处才不会命中 0 尺寸的 rect 兜底
    // happy-dom has no layout, so use far-away coordinates to miss the zero-sized rect fallback
    fireEvent.click(document.body, { clientX: 999, clientY: 999 })
    await waitFor(() => expect(popper().classList.contains('ewcp-tooltip--visible')).toBe(false))
  })

  it('click 触发的浮层按 Esc 关闭', async () => {
    render(() => (
      <Tooltip content="点击提示" trigger="click">
        <button>触发</button>
      </Tooltip>
    ))

    const popper = () => document.querySelector('.ewcp-tooltip') as HTMLElement
    fireEvent.click(screen.getByText('触发'))
    expect(popper().classList.contains('ewcp-tooltip--visible')).toBe(true)

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(popper().classList.contains('ewcp-tooltip--visible')).toBe(false))
  })
})
