import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { Notifications, notification } from './Notification'

describe('notification', () => {
  beforeEach(() => {
    notification.destroy()
  })

  afterEach(() => {
    vi.useRealTimers()
    notification.destroy()
  })

  it('挂载宿主后显示标题与描述', async () => {
    render(() => <Notifications />)

    notification.open({
      type: 'success',
      title: '发布成功',
      description: '版本 0.0.1 已上线。',
      duration: 0,
    })

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    screen.getByText('发布成功')
    screen.getByText('版本 0.0.1 已上线。')
  })

  it('相同 key 的通知会覆盖而不是堆叠', async () => {
    render(() => <Notifications />)

    notification.open({ key: 'sync', title: '正在同步…', duration: 0 })
    notification.open({ key: 'sync', title: '同步完成', duration: 0 })

    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(1))
    expect(screen.getByText('同步完成')).toBeTruthy()
  })

  it('点击关闭按钮后通知移除', async () => {
    render(() => <Notifications />)

    notification.open({ title: '可关闭的通知', duration: 0 })
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '关闭通知' }))

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })

  it('duration 到时自动关闭', async () => {
    vi.useFakeTimers()
    render(() => <Notifications />)

    notification.open({ title: '自动关闭', duration: 1000 })
    expect(screen.getByRole('alert')).toBeTruthy()

    vi.advanceTimersByTime(1200)

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  })
})
