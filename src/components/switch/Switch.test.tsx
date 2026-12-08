import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Switch } from './Switch'

describe('Switch', () => {
  it('渲染 switch 角色并反映 aria-checked', () => {
    const { getByRole } = render(() => <Switch checked />)
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })

  it('未受控时点击内部切换状态', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Switch onChange={onChange} />)
    const el = getByRole('switch')
    expect(el.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(el)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(el.getAttribute('aria-checked')).toBe('true')
  })

  it('受控 checked 变化会同步到 aria-checked', () => {
    const [checked, setChecked] = createSignal(false)
    const { getByRole } = render(() => <Switch checked={checked()} onChange={setChecked} />)
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('false')
    setChecked(true)
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })

  it('disabled / loading 时点击无效', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Switch disabled onChange={onChange} />)
    fireEvent.click(getByRole('switch'))
    expect(onChange).not.toHaveBeenCalled()

    const loading = render(() => <Switch loading onChange={onChange} />)
    fireEvent.click(loading.getByRole('switch'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('展示 checkedText / uncheckedText', () => {
    const [checked, setChecked] = createSignal(false)
    const { getByText, queryByText } = render(() => (
      <Switch checked={checked()} checkedText="开" uncheckedText="关" />
    ))
    expect(getByText('关')).toBeTruthy()
    setChecked(true)
    expect(getByText('开')).toBeTruthy()
    expect(queryByText('关')).toBeNull()
  })

  it('label 渲染为 label 元素，点文字也能切换并作为可访问名称', () => {
    const onChange = vi.fn()
    const { container, getByText, getByRole } = render(() => (
      <Switch label="夜间模式" onChange={onChange} />
    ))

    expect((container.firstElementChild as HTMLElement).tagName).toBe('LABEL')
    expect(getByRole('switch').getAttribute('aria-label')).toBe('夜间模式')

    fireEvent.click(getByText('夜间模式'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('name / value 输出隐藏 checkbox，表单数据跟随开关状态', () => {
    const [checked, setChecked] = createSignal(true)
    const { container } = render(() => (
      <form>
        <Switch name="notify" value="on" checked={checked()} onChange={setChecked} />
      </form>
    ))

    const input = container.querySelector<HTMLInputElement>('input[name="notify"]')
    expect(input?.checked).toBe(true)
    expect(input?.value).toBe('on')
    expect(input?.hidden).toBe(false)

    setChecked(false)
    expect(input?.checked).toBe(false)
  })

  it('size="lg" 输出对应类名', () => {
    const { container } = render(() => <Switch size="lg" />)
    expect(container.firstElementChild?.classList.contains('ew-switch--lg')).toBe(true)
  })
})
