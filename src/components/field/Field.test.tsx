import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { InputField, PasswordField, TextareaField, getPasswordStrength } from './Field'

describe('InputField', () => {
  it('渲染 label、placeholder 与受控值', () => {
    const { getByLabelText, getByPlaceholderText } = render(() => (
      <InputField label="标题" placeholder="请输入标题" value="你好" />
    ))
    expect(getByLabelText('标题')).toBeTruthy()
    const input = getByPlaceholderText('请输入标题') as HTMLInputElement
    expect(input.value).toBe('你好')
  })

  it('输入时把字符串回传给 onInput', () => {
    const onInput = vi.fn()
    const { getByRole } = render(() => <InputField onInput={onInput} />)
    fireEvent.input(getByRole('textbox'), { target: { value: 'abc' } })
    expect(onInput).toHaveBeenCalled()
    expect(onInput.mock.calls[0][0]).toBe('abc')
  })

  it('error 优先于 hint 展示', () => {
    const { getByText, queryByText } = render(() => (
      <InputField error="标题必填" hint="最多 20 字" />
    ))
    expect(getByText('标题必填')).toBeTruthy()
    expect(queryByText('最多 20 字')).toBeNull()
  })

  it('disabled 与 readonly 透传到原生控件', () => {
    const disabled = render(() => <InputField disabled />)
    expect((disabled.getByRole('textbox') as HTMLInputElement).disabled).toBe(true)

    const readonly = render(() => <InputField readonly value="固定内容" />)
    expect((readonly.getByRole('textbox') as HTMLInputElement).readOnly).toBe(true)
  })

  it('variant="plain" 输出无边框外观的类名', () => {
    const { container } = render(() => <InputField variant="plain" aria-label="消息" />)
    expect(container.querySelector('.ew-field')?.classList.contains('ew-field--plain')).toBe(true)
  })
})

describe('TextareaField', () => {
  it('输入时回传内容并显示字数统计', () => {
    const onInput = vi.fn()
    const { getByRole, getByText } = render(() => (
      <TextareaField value="ab" maxLength={10} onInput={onInput} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: 'abc' } })
    expect(onInput).toHaveBeenCalled()
    expect(onInput.mock.calls[0][0]).toBe('abc')
    expect(getByText('2 / 10')).toBeTruthy()
  })

  it('ref 交回原生 textarea，controlClass 落在容器上', () => {
    let el: HTMLTextAreaElement | undefined
    const { container, getByRole } = render(() => (
      <TextareaField
        value=""
        ref={node => {
          el = node
        }}
        controlClass="custom-control"
      />
    ))
    expect(el).toBe(getByRole('textbox'))
    expect(el?.tagName).toBe('TEXTAREA')
    expect(container.querySelector('.ew-field__control')?.classList.contains('custom-control')).toBe(
      true,
    )
  })

  it('variant="plain" 与 textarea 修饰类同时存在', () => {
    const { container } = render(() => <TextareaField variant="plain" aria-label="消息" value="" />)
    const root = container.querySelector('.ew-field')
    expect(root?.classList.contains('ew-field--textarea')).toBe(true)
    expect(root?.classList.contains('ew-field--plain')).toBe(true)
  })
})

describe('PasswordField', () => {
  it('切换按钮在明文与密文之间切换', () => {
    const { getByRole, container } = render(() => <PasswordField value="secret" />)
    const input = () => container.querySelector('input') as HTMLInputElement
    expect(input().type).toBe('password')
    fireEvent.click(getByRole('button', { name: '显示密码' }))
    expect(input().type).toBe('text')
  })

  it('getPasswordStrength 按长度/大小写/数字/符号累计等级', () => {
    expect(getPasswordStrength('')).toBe(0)
    expect(getPasswordStrength('abcdefgh')).toBe(1)
    expect(getPasswordStrength('Abcdefgh1')).toBe(3)
    expect(getPasswordStrength('Abcdefgh1!')).toBe(4)
  })
})
