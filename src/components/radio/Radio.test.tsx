import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Radio, RadioGroup } from './Radio'

describe('Radio', () => {
  it('独立使用时由 checked 控制选中态', () => {
    const { getByRole } = render(() => <Radio value="a" checked>选项 A</Radio>)
    expect((getByRole('radio') as HTMLInputElement).checked).toBe(true)
  })

  it('点击未选中的单选项触发 onChange 与 group onChange', () => {
    const onChange = vi.fn()
    const onGroupChange = vi.fn()
    const { getByRole } = render(() => (
      <RadioGroup options={['public', 'private']} value="public" onChange={onGroupChange} />
    ))
    fireEvent.click(getByRole('radio', { name: 'private' }))
    expect(onGroupChange).toHaveBeenCalledWith('private')

    const single = render(() => <Radio value="x" onChange={onChange} />)
    fireEvent.click(single.getByRole('radio'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('RadioGroup 的 value 决定选中项', () => {
    const [value, setValue] = createSignal<string>('private')
    const { getAllByRole } = render(() => (
      <RadioGroup
        options={[
          { label: '公开', value: 'public' },
          { label: '私密', value: 'private' },
        ]}
        value={value()}
      />
    ))
    const radios = getAllByRole('radio') as HTMLInputElement[]
    expect(radios).toHaveLength(2)
    expect(radios[0].checked).toBe(false)
    expect(radios[1].checked).toBe(true)

    setValue('public')
    expect((getAllByRole('radio')[0] as HTMLInputElement).checked).toBe(true)
    expect((getAllByRole('radio')[1] as HTMLInputElement).checked).toBe(false)
  })

  it('RadioGroup disabled 会禁用所有子项', () => {
    const onGroupChange = vi.fn()
    const { getAllByRole } = render(() => (
      <RadioGroup options={['a', 'b']} value="a" disabled onChange={onGroupChange} />
    ))
    const radios = getAllByRole('radio') as HTMLInputElement[]
    expect(radios.every(radio => radio.disabled)).toBe(true)
    fireEvent.click(radios[1])
    expect(onGroupChange).not.toHaveBeenCalled()
  })

  it('id / name 透传到原生 input', () => {
    const { getByRole } = render(() => <Radio id="plan-a" name="plan" value="a" checked>A</Radio>)
    const input = getByRole('radio') as HTMLInputElement
    expect(input.id).toBe('plan-a')
    expect(input.name).toBe('plan')
  })
})
