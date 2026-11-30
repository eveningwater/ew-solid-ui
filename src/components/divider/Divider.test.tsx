import { render } from '@solidjs/testing-library'
import { Divider } from './Divider'

describe('Divider', () => {
  it('默认渲染横向分隔线', () => {
    const { getByRole } = render(() => <Divider />)
    const divider = getByRole('separator')
    expect(divider.getAttribute('aria-orientation')).toBe('horizontal')
  })

  it('vertical 时方向为纵向且不展示文案', () => {
    const { getByRole, queryByText } = render(() => <Divider direction="vertical" label="隐藏" />)
    expect(getByRole('separator').getAttribute('aria-orientation')).toBe('vertical')
    expect(queryByText('隐藏')).toBeNull()
  })

  it('横向时展示文案', () => {
    const { getByText } = render(() => <Divider label="第二部分" labelPosition="left" />)
    expect(getByText('第二部分')).toBeTruthy()
  })
})
