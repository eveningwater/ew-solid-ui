import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Switch } from './Switch'
import { FormItem } from '../form'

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

  it('label 渲染进 switch 的 label 槽位，点文字也能切换并作为可访问名称', () => {
    const onChange = vi.fn()
    const { container, getByText, getByRole } = render(() => (
      <Switch label="夜间模式" onChange={onChange} />
    ))

    expect(container.querySelector('label.ewcp-switch')).toBeTruthy()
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

  it('size 映射成 vendor 的 small / default / large 类名', () => {
    const sm = render(() => <Switch size="sm" />)
    expect(sm.container.querySelector('.ewcp-switch--small')).toBeTruthy()

    const md = render(() => <Switch />)
    expect(md.container.querySelector('.ewcp-switch--default')).toBeTruthy()

    const lg = render(() => <Switch size="lg" />)
    expect(lg.container.querySelector('.ewcp-switch--large')).toBeTruthy()
  })

  it('size 变化重建实例后仍保留状态与 label 内容', () => {
    const [size, setSize] = createSignal<'sm' | 'md' | 'lg'>('sm')
    const { container } = render(() => <Switch size={size()} checked label="夜间" />)

    expect(container.querySelector('.ewcp-switch--small')).toBeTruthy()
    setSize('lg')

    expect(container.querySelector('.ewcp-switch--large')).toBeTruthy()
    expect(container.querySelector('input')?.getAttribute('aria-checked')).toBe('true')
    expect(container.textContent).toContain('夜间')
  })

  it('受控但父级不更新时视觉回退，不自行切换', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Switch checked={false} onChange={onChange} />)
    const el = getByRole('switch') as HTMLInputElement

    fireEvent.click(el)

    expect(onChange).toHaveBeenCalledWith(true)
    // 原生 checkbox 已被浏览器改掉，受控值把它拉回来 / The native checkbox flipped, the controlled value pulls it back
    expect(el.checked).toBe(false)
    expect(el.getAttribute('aria-checked')).toBe('false')
  })

  it('aria-label 优先于字符串 label 作为可访问名称', () => {
    const { getByRole } = render(() => <Switch label="夜间模式" aria-label="夜间模式开关" />)
    expect(getByRole('switch').getAttribute('aria-label')).toBe('夜间模式开关')
  })

  it('id / class 透传：根节点保留 ew-switch 与自定义类名', () => {
    const { container, getByRole } = render(() => <Switch id="night" class="custom" />)
    const root = container.querySelector('label.ewcp-switch') as HTMLElement

    expect(root.classList.contains('ew-switch')).toBe(true)
    expect(root.classList.contains('custom')).toBe(true)
    expect(getByRole('switch').id).toBe('night')
  })

  it('required 落到原生 checkbox 上', () => {
    const { container } = render(() => <Switch required name="notify" />)
    expect(container.querySelector<HTMLInputElement>('input[name="notify"]')?.required).toBe(true)
  })

  it('在 FormItem 内复用 controlId 作为 id', () => {
    const { getByRole, container } = render(() => (
      <FormItem label="通知">
        <Switch checked />
      </FormItem>
    ))
    const label = container.querySelector('label.ew-form-item__label') as HTMLLabelElement
    expect(getByRole('switch').id).toBe(label.getAttribute('for'))
  })
})
