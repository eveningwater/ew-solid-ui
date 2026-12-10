import { render } from '@solidjs/testing-library'
import { Spin } from './Spin'

describe('Spin', () => {
  it('默认渲染加载指示器，并展示 tip 文案', () => {
    const { getByRole, getByText } = render(() => <Spin tip="加载中…" />)
    expect(getByRole('status')).toBeTruthy()
    expect(getByText('加载中…')).toBeTruthy()
  })

  it('spinning 为 false 且无 children 时不渲染内容', () => {
    const { container } = render(() => <Spin spinning={false} />)
    expect(container.textContent).toBe('')
    expect(container.querySelector('[role="status"]')).toBeNull()
  })

  it('dots 变体渲染三点动画，不再渲染环形指示器', () => {
    const { getByRole, container } = render(() => (
      <Spin variant="dots" ariaLabel="正在输入" />
    ))

    expect(getByRole('status', { name: '正在输入' }).classList.contains('ew-spin--dots')).toBe(true)
    expect(container.querySelectorAll('.ew-spin__dot')).toHaveLength(3)
    expect(container.querySelector('.ew-spin__indicator')).toBeNull()
  })

  it('dots 变体支持 size 与 paused', () => {
    const { getByRole } = render(() => (
      <Spin variant="dots" size="sm" paused ariaLabel="已暂停" />
    ))
    const status = getByRole('status', { name: '已暂停' })
    expect(status.classList.contains('ew-spin--sm')).toBe(true)
    expect(status.classList.contains('ew-spin--paused')).toBe(true)
  })

  it('dots 的数字尺寸按 4:1 换算成单点直径变量', () => {
    const { getByRole } = render(() => <Spin variant="dots" size={24} ariaLabel="加载中" />)
    const status = getByRole('status', { name: '加载中' }) as HTMLElement
    expect(status.style.getPropertyValue('--ew-spin-dot-size')).toBe('6px')
  })

  it('独立指示器模式下 class 合并到根节点', () => {
    const { getByRole } = render(() => (
      <Spin variant="dots" class="waiting-dots" ariaLabel="正在输入" />
    ))
    const status = getByRole('status', { name: '正在输入' })
    expect(status.classList.contains('waiting-dots')).toBe(true)
    expect(status.classList.contains('ew-spin--dots')).toBe(true)
  })

  it('包裹内容时 class 只作用于包裹层', () => {
    const { container } = render(() => (
      <Spin class="custom-wrap">
        <span>列表内容</span>
      </Spin>
    ))
    expect(container.querySelector('.ew-spin__wrapper')?.classList.contains('custom-wrap')).toBe(true)
    expect(container.querySelector('[role="status"]')?.classList.contains('custom-wrap')).toBe(false)
  })

  it('包裹内容时渲染子节点并叠加遮罩', () => {
    const { getByText, getByRole } = render(() => (
      <Spin>
        <span>列表内容</span>
      </Spin>
    ))
    expect(getByText('列表内容')).toBeTruthy()
    expect(getByRole('status')).toBeTruthy()
  })

  it('spinning 为 false 时包裹内容不出现加载状态', () => {
    const { getByText, queryByRole } = render(() => (
      <Spin spinning={false}>
        <span>列表内容</span>
      </Spin>
    ))
    expect(getByText('列表内容')).toBeTruthy()
    expect(queryByRole('status')).toBeNull()
  })
})
