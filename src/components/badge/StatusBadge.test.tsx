import { render } from '@solidjs/testing-library'
import { Badge, StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('渲染 label 文案', () => {
    const { getByText } = render(() => <StatusBadge label="进行中" tone="primary" />)
    expect(getByText('进行中')).toBeTruthy()
  })

  it('未传 label 时渲染 children', () => {
    const { getByText } = render(() => <StatusBadge>已归档</StatusBadge>)
    expect(getByText('已归档')).toBeTruthy()
  })

  it('既无 label 也无 children 时不渲染节点', () => {
    const { container } = render(() => <StatusBadge />)
    expect(container.textContent).toBe('')
  })

  it('Badge 是 StatusBadge 的别名', () => {
    const { getByText } = render(() => <Badge label="成功" tone="success" />)
    expect(getByText('成功')).toBeTruthy()
  })
})
