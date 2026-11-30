import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Select } from './Select'

const OPTIONS = [
  { label: '公开', value: 'public' },
  { label: '登录可见', value: 'login' },
  { label: '归档', value: 'archived', disabled: true },
]

describe('Select', () => {
  it('无选中值时展示占位文案', () => {
    const { getByRole, getByText } = render(() => (
      <Select value="" options={OPTIONS} placeholder="请选择可见范围" onSelect={() => {}} />
    ))
    expect(getByText('请选择可见范围')).toBeTruthy()
    expect(getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
  })

  it('点击触发器展开选项，点击选项回调 onSelect 并回显文案', () => {
    const onSelect = vi.fn()
    const [value, setValue] = createSignal('public')
    const { getByRole, getAllByRole } = render(() => (
      <Select
        value={value()}
        options={OPTIONS}
        onSelect={next => {
          setValue(next)
          onSelect(next)
        }}
      />
    ))
    fireEvent.click(getByRole('combobox'))
    expect(getByRole('combobox').getAttribute('aria-expanded')).toBe('true')

    const options = getAllByRole('option')
    expect(options).toHaveLength(3)
    fireEvent.click(options[1])

    expect(onSelect).toHaveBeenCalledWith('login')
    expect(getByRole('combobox').textContent).toContain('登录可见')
    expect(getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
  })

  it('受控 value 变化时同步展示文案', () => {
    const [value, setValue] = createSignal('public')
    const { getByRole } = render(() => (
      <Select value={value()} options={OPTIONS} onSelect={setValue} />
    ))
    expect(getByRole('combobox').textContent).toContain('公开')
    setValue('login')
    expect(getByRole('combobox').textContent).toContain('登录可见')
  })

  it('disabled 时触发器不可用且无法展开', () => {
    const { getByRole } = render(() => (
      <Select value="public" options={OPTIONS} disabled onSelect={() => {}} />
    ))
    const trigger = getByRole('combobox') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })
})
