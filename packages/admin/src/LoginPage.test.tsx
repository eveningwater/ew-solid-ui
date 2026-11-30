import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createAuth } from './createAuth'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('提交成功后触发 onSuccess', async () => {
    const onSuccess = vi.fn()
    const auth = createAuth({
      storage: false,
      onSignIn: values =>
        values.username === 'admin' && values.password === '123456'
          ? { name: '管理员', roles: ['admin'] }
          : null,
    })

    const { container } = render(() => (
      <LoginPage
        auth={auth}
        initialValues={{ username: 'admin', password: '123456' }}
        onSuccess={onSuccess}
      />
    ))

    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
    expect(auth.user()?.name).toBe('管理员')
  })

  it('登录失败展示错误提示', async () => {
    const auth = createAuth({ storage: false, onSignIn: () => null })

    const { container, getByText } = render(() => (
      <LoginPage auth={auth} initialValues={{ username: 'admin', password: 'wrong' }} />
    ))

    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => expect(getByText('用户名或密码不正确')).toBeTruthy())
    expect(auth.isAuthenticated()).toBe(false)
  })

  it('必填校验不通过时不触发登录', async () => {
    const onSignIn = vi.fn(() => null)
    const auth = createAuth({ storage: false, onSignIn })
    const { container, getByText } = render(() => <LoginPage auth={auth} />)

    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => expect(getByText('请输入用户名')).toBeTruthy())
    expect(onSignIn).not.toHaveBeenCalled()
  })
})
