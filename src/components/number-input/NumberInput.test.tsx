import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { NumberInput } from './NumberInput'

const valueOf = (el: HTMLElement) => (el as HTMLInputElement).value

describe('NumberInput', () => {
  it('渲染 spinbutton 并回显受控值', () => {
    const { getByRole } = render(() => <NumberInput value={12} min={0} max={100} />)
    const input = getByRole('spinbutton')
    expect(valueOf(input)).toBe('12')
    expect(input.getAttribute('aria-valuemax')).toBe('100')
  })

  it('输入后失焦回调数值与 blur 类型', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <NumberInput value={1} onChange={onChange} />)
    const input = getByRole('spinbutton')
    fireEvent.input(input, { target: { value: '25' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalled()
    expect(onChange.mock.calls.at(-1)?.[0]).toBe(25)
    expect(onChange.mock.calls.at(-1)?.[1]).toEqual({ type: 'blur' })
  })

  it('键盘 ArrowUp 触发步进回调', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <NumberInput value={5} step={2} onChange={onChange} />)
    fireEvent.keyDown(getByRole('spinbutton'), { key: 'ArrowUp' })
    expect(onChange).toHaveBeenCalled()
    expect(onChange.mock.calls.at(-1)?.[0]).toBe(7)
    expect(onChange.mock.calls.at(-1)?.[1]).toEqual({ type: 'up' })
  })

  it('disabled 与 placeholder 透传到输入框', () => {
    const { getByRole } = render(() => (
      <NumberInput value={null} placeholder="请输入数量" disabled onChange={() => {}} />
    ))
    const input = getByRole('spinbutton') as HTMLInputElement
    expect(input.disabled).toBe(true)
    expect(input.getAttribute('placeholder')).toBe('请输入数量')
  })
})
