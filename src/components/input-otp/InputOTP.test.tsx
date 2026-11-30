import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { InputOTP } from './InputOTP'

const cellOf = (getByLabelText: (text: string) => HTMLElement, index: number, total: number) =>
  getByLabelText(`第 ${index} 位，共 ${total} 位`) as HTMLInputElement

describe('InputOTP', () => {
  it('按 length 渲染输入格，并展示已填字符', () => {
    const { getByLabelText } = render(() => <InputOTP value="12" length={4} />)
    expect(cellOf(getByLabelText, 1, 4).value).toBe('1')
    expect(cellOf(getByLabelText, 2, 4).value).toBe('2')
    expect(cellOf(getByLabelText, 3, 4).value).toBe('')
  })

  it('输入一位后回调完整值并把焦点移到下一格', () => {
    const onChange = vi.fn()
    const { getByLabelText } = render(() => <InputOTP value="" length={4} onChange={onChange} />)
    const first = cellOf(getByLabelText, 1, 4)
    fireEvent.input(first, { target: { value: '7' } })
    expect(onChange).toHaveBeenCalledWith('7')
    expect(document.activeElement).toBe(cellOf(getByLabelText, 2, 4))
  })

  it('填满后触发 onComplete', () => {
    const onChange = vi.fn()
    const onComplete = vi.fn()
    const { getByLabelText } = render(() => (
      <InputOTP value="123" length={4} onChange={onChange} onComplete={onComplete} />
    ))
    fireEvent.input(cellOf(getByLabelText, 4, 4), { target: { value: '4' } })
    expect(onChange).toHaveBeenCalledWith('1234')
    expect(onComplete).toHaveBeenCalledWith('1234')
  })

  it('Backspace 删除当前格内容，mask 时渲染密码类型', () => {
    const onChange = vi.fn()
    const { getByLabelText } = render(() => (
      <InputOTP value="12" length={4} mask onChange={onChange} />
    ))
    const second = cellOf(getByLabelText, 2, 4)
    expect(second.type).toBe('password')
    fireEvent.keyDown(second, { key: 'Backspace' })
    expect(onChange).toHaveBeenCalledWith('1')
  })
})
