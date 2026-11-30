import { describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@solidjs/testing-library'
import { ColorPicker } from './ColorPicker'

describe('ColorPicker', () => {
  it('渲染 label 并挂载取色器 DOM', async () => {
    const { getByText, container } = render(() => (
      <ColorPicker label="主题色" value="#9a5b33" onChange={() => {}} />
    ))
    expect(getByText('主题色')).toBeTruthy()
    await waitFor(() => {
      expect(container.querySelector('.ew-color-field__body')?.children.length).toBeGreaterThan(0)
    })
  })

  it('disabled 时外层带上禁用标记', () => {
    const { container } = render(() => (
      <ColorPicker value="#ffffff" disabled onChange={() => {}} />
    ))
    const root = container.querySelector('.ew-color-field') as HTMLElement
    expect(root.className).toContain('disabled')
  })

  it('外部受控 value 同步到实例时不回传 onChange', async () => {
    const onChange = vi.fn()
    const { container } = render(() => <ColorPicker value="#123456" onChange={onChange} />)
    await waitFor(() => {
      expect(container.querySelector('.ew-color-field__body')?.children.length).toBeGreaterThan(0)
    })
    expect(onChange).not.toHaveBeenCalled()
  })
})
