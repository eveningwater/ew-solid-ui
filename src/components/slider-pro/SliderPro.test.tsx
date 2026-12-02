import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { SliderPro } from './SliderPro'

const mockRect = (width: number, height: number): DOMRect =>
  ({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect

const railOf = (container: HTMLElement) =>
  container.querySelector('.ew-slider-pro__rail') as HTMLElement

describe('SliderPro', () => {
  it('渲染单个手柄并带完整 aria 信息', () => {
    const { getAllByRole } = render(() => <SliderPro value={30} />)
    const handles = getAllByRole('slider')
    expect(handles).toHaveLength(1)
    expect(handles[0].getAttribute('aria-valuenow')).toBe('30')
    expect(handles[0].getAttribute('aria-valuemin')).toBe('0')
    expect(handles[0].getAttribute('aria-valuemax')).toBe('100')
    expect(handles[0].getAttribute('aria-orientation')).toBe('horizontal')
    expect(handles[0].getAttribute('tabindex')).toBe('0')
  })

  it('range 模式渲染两个手柄并按值排序', () => {
    const { getAllByRole } = render(() => <SliderPro range value={[70, 20]} />)
    const handles = getAllByRole('slider')
    expect(handles.map(handle => handle.getAttribute('aria-valuenow'))).toEqual(['20', '70'])
  })

  it('键盘方向键、PageUp、Home、End 调整取值并触发完成回调', () => {
    const onChange = vi.fn()
    const onChangeComplete = vi.fn()
    const { getByRole } = render(() => (
      <SliderPro value={30} onChange={onChange} onChangeComplete={onChangeComplete} />
    ))
    const handle = getByRole('slider')
    fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(31)
    fireEvent.keyDown(handle, { key: 'PageUp' })
    expect(onChange).toHaveBeenLastCalledWith(41)
    fireEvent.keyDown(handle, { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith(0)
    fireEvent.keyDown(handle, { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith(100)
    expect(onChangeComplete).toHaveBeenLastCalledWith(100)
  })

  it('点击轨道跳到对应位置，拖动时持续回调，松手触发 onChangeComplete', () => {
    const onChange = vi.fn()
    const onChangeComplete = vi.fn()
    const { container } = render(() => (
      <SliderPro defaultValue={20} onChange={onChange} onChangeComplete={onChangeComplete} />
    ))
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(200, 14))
    const root = container.firstElementChild as HTMLElement

    fireEvent.pointerDown(root, { clientX: 150, clientY: 7 })
    expect(onChange).toHaveBeenLastCalledWith(75)

    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 100 }))
    expect(onChange).toHaveBeenLastCalledWith(50)

    window.dispatchEvent(new MouseEvent('pointerup'))
    expect(onChangeComplete).toHaveBeenLastCalledWith(50)
  })

  it('拖动 range 手柄时被相邻手柄夹住，不会交叉', () => {
    const onChange = vi.fn()
    const { container, getAllByRole } = render(() => (
      <SliderPro range defaultValue={[20, 40]} onChange={onChange} />
    ))
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(200, 14))

    fireEvent.pointerDown(getAllByRole('slider')[0], { clientX: 0, clientY: 7 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 180 }))
    expect(onChange).toHaveBeenLastCalledWith([40, 40])
    window.dispatchEvent(new MouseEvent('pointerup'))
  })

  it('draggableTrack 时整段区间一起平移', () => {
    const onChange = vi.fn()
    const { container } = render(() => (
      <SliderPro
        range={{ draggableTrack: true }}
        defaultValue={[20, 40]}
        onChange={onChange}
      />
    ))
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(200, 14))
    const root = container.firstElementChild as HTMLElement

    fireEvent.pointerDown(root, { clientX: 60, clientY: 7 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 120 }))
    expect(onChange).toHaveBeenLastCalledWith([50, 70])
    window.dispatchEvent(new MouseEvent('pointerup'))
  })

  it('reverse 反转坐标轴', () => {
    const onChange = vi.fn()
    const { container } = render(() => <SliderPro defaultValue={50} reverse onChange={onChange} />)
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(200, 14))
    fireEvent.pointerDown(container.firstElementChild as HTMLElement, { clientX: 50, clientY: 7 })
    expect(onChange).toHaveBeenLastCalledWith(75)
    window.dispatchEvent(new MouseEvent('pointerup'))
  })

  it('垂直模式按 Y 轴换算，并用 aria-orientation 标记', () => {
    const onChange = vi.fn()
    const { container, getByRole } = render(() => (
      <SliderPro orientation="vertical" defaultValue={50} onChange={onChange} />
    ))
    expect(getByRole('slider').getAttribute('aria-orientation')).toBe('vertical')
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(14, 200))
    fireEvent.pointerDown(container.firstElementChild as HTMLElement, { clientX: 7, clientY: 50 })
    expect(onChange).toHaveBeenLastCalledWith(75)
    window.dispatchEvent(new MouseEvent('pointerup'))
  })

  it('渲染 marks 文案与 dots 圆点', () => {
    const { container } = render(() => (
      <SliderPro
        defaultValue={50}
        dots
        step={25}
        marks={{ 0: '0°C', 50: '50°C', 100: '100°C' }}
      />
    ))
    const labels = [...container.querySelectorAll('.ew-slider-pro__mark-text')].map(
      node => node.textContent,
    )
    expect(labels).toEqual(['0°C', '50°C', '100°C'])
    expect(container.querySelectorAll('.ew-slider-pro__mark-dot')).toHaveLength(5)
  })

  it('step=null 时只能取 marks、min、max', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <SliderPro
        defaultValue={20}
        step={null}
        marks={{ 0: '0', 50: '50', 100: '100' }}
        onChange={onChange}
      />
    ))
    fireEvent.keyDown(getByRole('slider'), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(50)
  })

  it('disabled 时忽略交互并可被读屏识别', () => {
    const onChange = vi.fn()
    const { container, getByRole } = render(() => (
      <SliderPro defaultValue={20} disabled onChange={onChange} />
    ))
    vi.spyOn(railOf(container), 'getBoundingClientRect').mockReturnValue(mockRect(200, 14))
    fireEvent.pointerDown(container.firstElementChild as HTMLElement, { clientX: 150, clientY: 7 })
    expect(onChange).not.toHaveBeenCalled()
    const handle = getByRole('slider')
    expect(handle.getAttribute('aria-disabled')).toBe('true')
    expect(handle.getAttribute('tabindex')).toBe('-1')
  })

  it('tooltip.open 常显并按 formatter 格式化', () => {
    const { getByRole } = render(() => (
      <SliderPro value={30} tooltip={{ open: true, formatter: value => `OPEN-${value}` }} />
    ))
    expect(getByRole('slider')).toBeTruthy()
    expect(document.body.textContent).toContain('OPEN-30')
  })

  it('formatter 返回 null 时隐藏 tooltip', () => {
    render(() => <SliderPro value={30} tooltip={{ open: true, formatter: () => null }} />)
    expect(document.body.textContent).not.toContain('OPEN-')
  })
})