import { afterEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@solidjs/testing-library'
import { Toasts, clearToasts, toast } from './Toasts'

describe('toast', () => {
  afterEach(() => {
    clearToasts()
  })

  it('挂载 Toasts 宿主后可显示提示文案', async () => {
    render(() => <Toasts />)

    toast.success('操作成功')

    await waitFor(() => expect(screen.getByText('操作成功')).toBeTruthy())
  })

  it('多条提示同时存在', async () => {
    render(() => <Toasts />)

    toast.info('普通提示一')
    toast.info('普通提示二')

    await waitFor(() => expect(screen.getByText('普通提示一')).toBeTruthy())
    expect(screen.getAllByText('普通提示二')).toHaveLength(1)
  })

  it('dismiss 关闭指定提示而不影响其它提示', async () => {
    render(() => <Toasts />)

    const first = toast.info('第一条提示')
    toast.info('第二条提示')
    await waitFor(() => expect(screen.getByText('第一条提示')).toBeTruthy())

    toast.dismiss(first)

    await waitFor(() => expect(screen.queryByText('第一条提示')).toBeNull())
    expect(screen.getByText('第二条提示')).toBeTruthy()
  })

  it('clear 清空全部提示', async () => {
    render(() => <Toasts />)

    toast.warning('请注意')
    await waitFor(() => expect(screen.getByText('请注意')).toBeTruthy())

    toast.clear()

    await waitFor(() => expect(screen.queryByText('请注意')).toBeNull())
  })
})
