import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Cascader } from './Cascader'

const OPTIONS = [
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'shanghai', label: '上海' },
      { value: 'hangzhou', label: '杭州' },
    ],
  },
  { value: 'north', label: '华北', children: [{ value: 'beijing', label: '北京' }] },
]

describe('Cascader', () => {
  it('无值时展示占位文案', () => {
    const { getByText, getByRole } = render(() => (
      <Cascader options={OPTIONS} placeholder="请选择城市" />
    ))
    expect(getByText('请选择城市')).toBeTruthy()
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('false')
  })

  it('逐级展开并选中叶子后回调完整路径', () => {
    const onChange = vi.fn()
    const { getByRole, getByText, getAllByRole } = render(() => (
      <Cascader options={OPTIONS} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择/ }))
    expect(getAllByRole('option')).toHaveLength(2)
    expect(getAllByRole('option')[0].classList.contains('ewcp-button--text')).toBe(true)

    fireEvent.click(getByRole('option', { name: /华东/ }))
    fireEvent.click(getByRole('option', { name: /上海/ }))

    expect(onChange).toHaveBeenCalledWith(['east', 'shanghai'])
    expect(getByText('华东')).toBeTruthy()
    expect(getByText('上海')).toBeTruthy()
    expect(getByRole('button', { name: /上海/ }).getAttribute('aria-expanded')).toBe('false')
  })

  it('clearable 时点击清除按钮回调空路径', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Cascader options={OPTIONS} value={['east', 'shanghai']} clearable onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: 'clear' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('disabled 时无法展开面板', () => {
    const { getByRole, queryAllByRole } = render(() => (
      <Cascader options={OPTIONS} disabled />
    ))
    const trigger = getByRole('button') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)
    fireEvent.click(trigger)
    expect(queryAllByRole('option')).toHaveLength(0)
  })
})
