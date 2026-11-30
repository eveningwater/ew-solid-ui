import { fireEvent, render } from '@solidjs/testing-library'
import { Alert } from './Alert'

describe('Alert', () => {
  it('渲染消息与描述', () => {
    const { getByRole, getByText } = render(() => (
      <Alert type="success" message="保存成功" description="配置已同步到本地" />
    ))
    const alert = getByRole('alert')
    expect(alert).toBeTruthy()
    expect(getByText('保存成功')).toBeTruthy()
    expect(getByText('配置已同步到本地')).toBeTruthy()
  })

  it('showIcon 为 false 时不渲染类型图标', () => {
    const { getByRole, container } = render(() => (
      <Alert message="无图标" showIcon={false} />
    ))
    expect(getByRole('alert')).toBeTruthy()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('点击关闭按钮后隐藏并回调 onClose', () => {
    const onClose = vi.fn()
    const { getByRole, queryByRole } = render(() => (
      <Alert message="可关闭提示" closable onClose={onClose} />
    ))
    fireEvent.click(getByRole('button', { name: '关闭提示' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(queryByRole('alert')).toBeNull()
  })
})
