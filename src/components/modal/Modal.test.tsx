import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Modal } from './Modal'

describe('Modal', () => {
  it('open 时渲染标题、内容与页脚', () => {
    render(() => (
      <Modal open title="新建作品" onClose={() => {}} footer={<button>保存</button>}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain('新建作品')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    screen.getByText('弹窗正文')
    screen.getByRole('button', { name: '保存' })
  })

  it('open 为 false 时不渲染', () => {
    render(() => (
      <Modal open={false} title="新建作品" onClose={() => {}}>
        <p>弹窗正文</p>
      </Modal>
    ))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('按 Esc 与点击关闭按钮都会触发 onClose', () => {
    const onClose = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose}>
        <p>弹窗正文</p>
      </Modal>
    ))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('点击遮罩关闭，closeOnMask=false 时不关闭', () => {
    const onClose = vi.fn()
    const first = render(() => (
      <Modal open title="新建作品" onClose={onClose} closeOnMask={false}>
        <p>弹窗正文</p>
      </Modal>
    ))

    fireEvent.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(onClose).not.toHaveBeenCalled()
    first.unmount()

    const onClose2 = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose2}>
        <p>弹窗正文</p>
      </Modal>
    ))
    fireEvent.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(onClose2).toHaveBeenCalledTimes(1)
  })
})
