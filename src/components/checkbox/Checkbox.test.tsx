import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('渲染 label 并反映受控选中态', () => {
    const { getByRole, getByText } = render(() => (
      <Checkbox checked label="记住我" onChange={() => {}} />
    ))
    expect(getByText('记住我')).toBeTruthy()
    expect((getByRole('checkbox') as HTMLInputElement).checked).toBe(true)
    expect(getByRole('checkbox').getAttribute('aria-checked')).toBe('true')
  })

  it('点击时回调取反后的选中态', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Checkbox checked={false} onChange={onChange} />)
    fireEvent.click(getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('indeterminate 半选态写到原生 input 并透出 aria-checked=mixed', () => {
    const { getByRole } = render(() => (
      <Checkbox checked={false} indeterminate onChange={() => {}} />
    ))
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    expect(input.getAttribute('aria-checked')).toBe('mixed')
  })

  it('disabled 时不触发 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Checkbox checked={false} disabled onChange={onChange} />)
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.disabled).toBe(true)
    fireEvent.click(input)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('id / name / value / required 透传到原生 input', () => {
    const { getByRole } = render(() => (
      <Checkbox id="agree" name="agree" value="yes" required checked={false} onChange={() => {}} />
    ))
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.id).toBe('agree')
    expect(input.name).toBe('agree')
    expect(input.value).toBe('yes')
    expect(input.required).toBe(true)
  })
})
