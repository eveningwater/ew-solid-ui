import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Tour, type TourStep } from './Tour'

const steps: TourStep[] = [
  { title: '第一步', description: '描述一' },
  { title: '第二步', description: '描述二' },
]

describe('Tour', () => {
  it('open 时渲染引导面板与步骤进度', () => {
    render(() => <Tour open steps={steps} />)

    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain('第一步')
    expect(dialog.textContent).toContain('描述一')
    screen.getByText('第 1 步，共 2 步')
  })

  it('open 为 false 时不渲染任何内容', () => {
    render(() => <Tour open={false} steps={steps} />)

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('点击下一步切换步骤，最后一步触发 onFinish 与 onClose', () => {
    const onChange = vi.fn()
    const onFinish = vi.fn()
    const onClose = vi.fn()
    render(() => (
      <Tour open steps={steps} onChange={onChange} onFinish={onFinish} onClose={onClose} />
    ))

    fireEvent.click(screen.getByText('下一步'))
    expect(onChange).toHaveBeenCalledWith(1)
    screen.getByText('第二步')
    screen.getByText('第 2 步，共 2 步')
    screen.getByText('上一步')

    // 最后一步的主按钮（Button 的动态文案目前不会刷新，这里按位置取最后一个按钮）
    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[buttons.length - 1])
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Esc 与点击遮罩触发 onClose，maskClosable=false 时遮罩不关闭', () => {
    const onClose = vi.fn()
    const first = render(() => <Tour open steps={steps} onClose={onClose} />)

    const mask = screen.getByRole('dialog').firstElementChild as HTMLElement
    fireEvent.click(mask)
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
    first.unmount()

    const onClose2 = vi.fn()
    render(() => <Tour open steps={steps} onClose={onClose2} maskClosable={false} />)
    fireEvent.click(screen.getByRole('dialog').firstElementChild as HTMLElement)
    expect(onClose2).not.toHaveBeenCalled()
  })
})
