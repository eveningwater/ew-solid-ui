import { fireEvent, render } from '@solidjs/testing-library'
import { Splitter } from './Splitter'

const panels = (): [{ content: any; size?: number; min?: number; max?: number }, { content: any }] => [
  { content: <span>左面板</span>, size: 40, min: 20, max: 70 },
  { content: <span>右面板</span> },
]

describe('Splitter', () => {
  it('渲染两个面板并露出初始占比', () => {
    const { getByText, getByRole } = render(() => <Splitter panels={panels()} />)
    expect(getByText('左面板')).toBeTruthy()
    expect(getByText('右面板')).toBeTruthy()
    const bar = getByRole('separator')
    expect(bar.getAttribute('aria-valuenow')).toBe('40')
    expect(bar.getAttribute('aria-valuemin')).toBe('20')
    expect(bar.getAttribute('aria-valuemax')).toBe('70')
  })

  it('方向键微调占比并回调 onResize', () => {
    const onResize = vi.fn()
    const { getByRole } = render(() => <Splitter panels={panels()} onResize={onResize} />)
    const bar = getByRole('separator')
    fireEvent.keyDown(bar, { key: 'ArrowRight' })
    expect(onResize).toHaveBeenLastCalledWith([42, 58])
    expect(bar.getAttribute('aria-valuenow')).toBe('42')

    fireEvent.keyDown(bar, { key: 'ArrowLeft', shiftKey: true })
    expect(onResize).toHaveBeenLastCalledWith([32, 68])
  })

  it('Home / End 跳到最小与最大占比，并受 min / max 限制', () => {
    const onResize = vi.fn()
    const { getByRole } = render(() => <Splitter panels={panels()} onResize={onResize} />)
    const bar = getByRole('separator')
    fireEvent.keyDown(bar, { key: 'Home' })
    expect(onResize).toHaveBeenLastCalledWith([20, 80])
    fireEvent.keyDown(bar, { key: 'End' })
    expect(onResize).toHaveBeenLastCalledWith([70, 30])
  })

  it('纵向分栏使用上下方向键', () => {
    const onResize = vi.fn()
    const { getByRole } = render(() => (
      <Splitter orientation="vertical" panels={panels()} onResize={onResize} />
    ))
    const bar = getByRole('separator')
    expect(bar.getAttribute('aria-orientation')).toBe('horizontal')
    fireEvent.keyDown(bar, { key: 'ArrowDown' })
    expect(onResize).toHaveBeenLastCalledWith([42, 58])
  })

  it('拖动分隔条按指针位置调整占比', () => {
    const onResize = vi.fn()
    const { getByRole, container } = render(() => (
      <Splitter panels={panels()} onResize={onResize} />
    ))
    const rootEl = container.firstElementChild as HTMLElement
    vi.spyOn(rootEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)

    fireEvent.pointerDown(getByRole('separator'))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 120 }))
    expect(onResize).toHaveBeenLastCalledWith([60, 40])
    window.dispatchEvent(new MouseEvent('pointerup'))
  })
})
