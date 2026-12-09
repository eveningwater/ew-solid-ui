import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Slider } from './Slider'

describe('Slider', () => {
  it('按 min/max/value 渲染 range 控件', () => {
    const { getByRole } = render(() => <Slider value={30} min={10} max={50} />)
    const input = getByRole('slider') as HTMLInputElement
    expect(input.min).toBe('10')
    expect(input.max).toBe('50')
    expect(input.value).toBe('30')
  })

  it('ariaLabel 为原生 range 提供可访问名称', () => {
    const { getByRole } = render(() => <Slider value={30} ariaLabel="音量" />)
    expect(getByRole('slider', { name: '音量' })).toBeTruthy()
  })

  it('输入时触发 onChange 并回显当前值', () => {
    const onChange = vi.fn()
    const { getByRole, getByText } = render(() => (
      <Slider min={0} max={100} showValue onChange={onChange} />
    ))
    fireEvent.input(getByRole('slider'), { target: { value: '42' } })
    expect(onChange).toHaveBeenCalledWith(42)
    expect(getByText('42')).toBeTruthy()
  })

  it('pointerup 时触发 onAfterChange', () => {
    const onAfterChange = vi.fn()
    const { getByRole } = render(() => (
      <Slider value={20} onAfterChange={onAfterChange} />
    ))
    fireEvent.pointerUp(getByRole('slider'))
    expect(onAfterChange).toHaveBeenCalledWith(20)
  })

  it('disabled 时控件被禁用', () => {
    const { getByRole } = render(() => <Slider value={10} disabled />)
    expect((getByRole('slider') as HTMLInputElement).disabled).toBe(true)
  })

  it('读数 output 通过 for 关联到 range', () => {
    const { container, getByRole } = render(() => <Slider value={30} showValue />)
    const input = getByRole('slider') as HTMLInputElement
    const output = container.querySelector('output') as HTMLOutputElement
    expect(input.id).toBeTruthy()
    expect(output.getAttribute('for')).toBe(input.id)
    expect(output.textContent).toBe('30')
  })

  it('外部 id 用于 range 与读数关联', () => {
    const { container, getByRole } = render(() => <Slider value={10} id="brush-size" showValue />)
    expect((getByRole('slider') as HTMLInputElement).id).toBe('brush-size')
    expect(container.querySelector('output')?.getAttribute('for')).toBe('brush-size')
  })

  it('受控值外部变化时读数同步', () => {
    const [value, setValue] = createSignal(20)
    const { container } = render(() => <Slider value={value()} showValue />)
    const readout = () => container.querySelector('output') as HTMLOutputElement
    expect(readout().textContent).toBe('20')

    setValue(80)
    expect(readout().textContent).toBe('80')
  })
})
