import { render, fireEvent } from '@solidjs/testing-library'
import { Sender } from './Sender'

const PLACEHOLDER = '输入消息，Enter 发送，Shift + Enter 换行'

describe('Sender', () => {
  it('渲染默认占位文案并在输入时回调', () => {
    const onChange = vi.fn()
    const { getByPlaceholderText } = render(() => <Sender value="" onChange={onChange} />)
    const textarea = getByPlaceholderText(PLACEHOLDER) as HTMLTextAreaElement

    fireEvent.input(textarea, { target: { value: '你好' } })
    expect(onChange.mock.calls[0]?.[0]).toBe('你好')
  })

  it('Enter 发送去除首尾空白后的内容', () => {
    const onSubmit = vi.fn()
    const { getByPlaceholderText } = render(() => (
      <Sender value="  你好  " onChange={() => {}} onSubmit={onSubmit} />
    ))

    fireEvent.keyDown(getByPlaceholderText(PLACEHOLDER), { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('你好')
  })

  it('Shift + Enter 不触发发送', () => {
    const onSubmit = vi.fn()
    const { getByPlaceholderText } = render(() => (
      <Sender value="你好" onChange={() => {}} onSubmit={onSubmit} />
    ))

    fireEvent.keyDown(getByPlaceholderText(PLACEHOLDER), { key: 'Enter', shiftKey: true })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('loading 时发送按钮切换为停止并触发 onCancel', () => {
    const onCancel = vi.fn()
    const { getByRole, queryByRole } = render(() => (
      <Sender value="你好" onChange={() => {}} loading onCancel={onCancel} />
    ))

    expect(queryByRole('button', { name: '发送' })).toBeNull()
    fireEvent.click(getByRole('button', { name: '停止生成' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('内容为空时发送按钮不可用', () => {
    const onSubmit = vi.fn()
    const { getByRole } = render(() => <Sender value="   " onChange={() => {}} onSubmit={onSubmit} />)

    fireEvent.click(getByRole('button', { name: '发送' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
