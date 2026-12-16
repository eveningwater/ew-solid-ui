import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Form } from '../form'
import { FormItem } from '../form/FormItem'
import { createForm } from '../form/useForm'
import { Slider } from './Slider'

describe('Slider', () => {
  it('按 min/max/value 渲染 range 控件', () => {
    const { getByRole } = render(() => <Slider value={30} min={10} max={50} ariaLabel="数值" />)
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
      <Slider min={0} max={100} showValue onChange={onChange} ariaLabel="数值" />
    ))
    fireEvent.input(getByRole('slider'), { target: { value: '42' } })
    expect(onChange).toHaveBeenCalledWith(42)
    expect(getByText('42')).toBeTruthy()
  })

  it('pointerup 时触发 onAfterChange', () => {
    const onAfterChange = vi.fn()
    const { getByRole } = render(() => (
      <Slider value={20} onAfterChange={onAfterChange} ariaLabel="数值" />
    ))
    fireEvent.pointerUp(getByRole('slider'))
    expect(onAfterChange).toHaveBeenCalledWith(20)
  })

  it('disabled 时控件被禁用', () => {
    const { getByRole } = render(() => <Slider value={10} disabled ariaLabel="数值" />)
    expect((getByRole('slider') as HTMLInputElement).disabled).toBe(true)
  })

  it('读数 output 通过 for 关联到 range', () => {
    const { container, getByRole } = render(() => <Slider value={30} showValue ariaLabel="数值" />)
    const input = getByRole('slider') as HTMLInputElement
    const output = container.querySelector('output') as HTMLOutputElement
    expect(input.id).toBeTruthy()
    expect(output.getAttribute('for')).toBe(input.id)
    expect(output.textContent).toBe('30')
  })

  it('外部 id 用于 range 与读数关联', () => {
    const { container, getByRole } = render(() => (
      <Slider value={10} id="brush-size" showValue ariaLabel="笔刷大小" />
    ))
    expect((getByRole('slider') as HTMLInputElement).id).toBe('brush-size')
    expect(container.querySelector('output')?.getAttribute('for')).toBe('brush-size')
  })

  it('受控值外部变化时读数同步', () => {
    const [value, setValue] = createSignal(20)
    const { container } = render(() => <Slider value={value()} showValue ariaLabel="数值" />)
    const readout = () => container.querySelector('output') as HTMLOutputElement
    expect(readout().textContent).toBe('20')

    setValue(80)
    expect(readout().textContent).toBe('80')
  })

  it('formatValue 同时作用于读数与 aria-valuetext', () => {
    const { container } = render(() => (
      <Slider
        value={0.1 + 0.2}
        min={0}
        max={1}
        step={0.1}
        showValue
        formatValue={value => `${Math.round(value * 100)}%`}
        ariaLabel="进度"
      />
    ))

    expect(container.querySelector('output')?.textContent).toBe('30%')
    expect(container.querySelector('input')?.getAttribute('aria-valuetext')).toBe('30%')
  })

  it('未传 formatValue 时读数保持原始数值', () => {
    const raw = 0.1 + 0.2
    const { container } = render(() => (
      <Slider value={raw} min={0} max={1} step={0.1} showValue ariaLabel="进度" />
    ))

    expect(container.querySelector('output')?.textContent).toBe(String(raw))
    expect(container.querySelector('input')?.hasAttribute('aria-valuetext')).toBe(false)
  })

  it('缺少可访问名称时输出开发期告警', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(() => <Slider value={10} />)

    const output = warn.mock.calls.flat().join(' ')
    expect(output).toContain('ariaLabel')

    warn.mockRestore()
  })

  it('FormItem 内由 label 命名时不告警', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const form = createForm({ initialValues: { volume: 10 } })
    render(() => (
      <Form form={form}>
        <FormItem label="音量" name="volume">
          <Slider />
        </FormItem>
      </Form>
    ))

    const output = warn.mock.calls.flat().join(' ')
    expect(output).not.toContain('ariaLabel')

    warn.mockRestore()
  })
})
