import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { FloatButton } from './FloatButton'

describe('FloatButton', () => {
  it('使用 description 作为按钮的可访问名称', () => {
    const { getByRole } = render(() => <FloatButton description="新建" />)

    expect(getByRole('button', { name: '新建' })).toBeTruthy()
  })

  it('点击按钮触发 onClick', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => <FloatButton description="新建" onClick={onClick} />)

    fireEvent.click(getByRole('button', { name: '新建' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('支持自定义 children 作为按钮内容', () => {
    const { getByText, getByRole } = render(() => (
      <FloatButton>
        <span>置顶</span>
      </FloatButton>
    ))

    getByText('置顶')
    expect(getByRole('button')).toBeTruthy()
  })
})
