import { describe, expect, it } from 'vitest'
import { createAuth } from './createAuth'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    map,
    storage: {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => void map.set(key, value),
      removeItem: (key: string) => void map.delete(key),
    },
  }
}

describe('createAuth', () => {
  it('默认用用户名生成用户并持久化，登出后清除', async () => {
    const { map, storage } = memoryStorage()
    const auth = createAuth({ storage })

    expect(auth.isAuthenticated()).toBe(false)
    await expect(auth.signIn({ username: 'admin', password: '123456' })).resolves.toBe(true)
    expect(auth.user()?.name).toBe('admin')
    expect(JSON.parse(map.get('ew-admin-auth') ?? '{}')).toMatchObject({ name: 'admin' })

    auth.signOut()
    expect(auth.isAuthenticated()).toBe(false)
    expect(map.has('ew-admin-auth')).toBe(false)
  })

  it('自定义 onSignIn 返回空值表示登录失败', async () => {
    const auth = createAuth({ storage: false, onSignIn: () => null })

    await expect(auth.signIn({ username: 'a', password: 'b' })).resolves.toBe(false)
    expect(auth.user()).toBeNull()
  })

  it('自定义 onSignIn 使用返回的用户信息', async () => {
    const auth = createAuth({
      storage: false,
      onSignIn: values => ({ name: values.username, roles: ['admin'] }),
    })

    await auth.signIn({ username: 'root', password: 'x' })
    expect(auth.user()).toEqual({ name: 'root', roles: ['admin'] })
  })

  it('角色与权限按任意匹配判断，不传条件时直接通过', () => {
    const auth = createAuth({
      storage: false,
      initialUser: { name: 'admin', roles: ['admin'], permissions: ['user:delete'] },
    })

    expect(auth.hasRole()).toBe(true)
    expect(auth.hasRole('admin')).toBe(true)
    expect(auth.hasRole(['ops', 'admin'])).toBe(true)
    expect(auth.hasRole('ops')).toBe(false)
    expect(auth.hasPermission()).toBe(true)
    expect(auth.hasPermission('user:delete')).toBe(true)
    expect(auth.hasPermission(['user:delete', 'user:edit'])).toBe(true)
    expect(auth.hasPermission('user:create')).toBe(false)
  })
})
