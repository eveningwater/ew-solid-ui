import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { AutoComplete } from './AutoComplete'

const OPTIONS = [
  { value: 'apple' },
  { value: 'apricot', label: '杏' },
  { value: 'banana' },
  { value: 'blocked', disabled: true },
]

describe('AutoComplete', () => {
  it('渲染输入框与占位文案', () => {
    const { getByRole } = render(() => (
      <AutoComplete options={OPTIONS} placeholder="搜索水果" />
    ))
    expect((getByRole('textbox') as HTMLInputElement).placeholder).toBe('搜索水果')
  })

  it('输入时回调 onInput 并按关键字过滤候选', () => {
    const onInput = vi.fn()
    const { getByRole, getAllByRole } = render(() => (
      <AutoComplete options={OPTIONS} onInput={onInput} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: 'ap' } })
    expect(onInput).toHaveBeenCalledWith('ap')
    const options = getAllByRole('option')
    expect(options).toHaveLength(2)
    expect(options[1].textContent).toBe('杏')
  })

  it('点击候选项回填并触发 onSelect', () => {
    const onSelect = vi.fn()
    const { getByRole, getByText } = render(() => (
      <AutoComplete options={OPTIONS} onSelect={onSelect} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: 'ban' } })
    fireEvent.click(getByText('banana'))
    expect(onSelect).toHaveBeenCalledWith({ value: 'banana' })
    expect((getByRole('textbox') as HTMLInputElement).value).toBe('banana')
  })

  it('键盘上下选择后 Enter 确认，无匹配时展示空态', () => {
    const onSelect = vi.fn()
    const { getByRole, getByText, queryByRole } = render(() => (
      <AutoComplete options={OPTIONS} onSelect={onSelect} />
    ))
    const input = getByRole('textbox')
    fireEvent.input(input, { target: { value: 'ap' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith({ value: 'apple' })

    fireEvent.input(input, { target: { value: 'zzz' } })
    expect(getByText('无匹配项')).toBeTruthy()
    expect(queryByRole('listbox')).toBeNull()
  })

  it('disabled 时聚焦不展开候选', () => {
    const { getByRole, queryByRole } = render(() => <AutoComplete options={OPTIONS} disabled />)
    const input = getByRole('textbox') as HTMLInputElement
    expect(input.disabled).toBe(true)
    fireEvent.focus(input)
    expect(queryByRole('listbox')).toBeNull()
  })

  it('悬停候选项时更新高亮，按下时阻止输入框失焦', () => {
    const { getByRole, getAllByRole } = render(() => <AutoComplete options={OPTIONS} />)
    fireEvent.input(getByRole('textbox'), { target: { value: 'ap' } })
    const options = getAllByRole('option')

    fireEvent.mouseEnter(options[1])
    expect(options[1].getAttribute('aria-selected')).toBe('true')
    expect(options[0].getAttribute('aria-selected')).toBe('false')

    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    options[1].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })
})
