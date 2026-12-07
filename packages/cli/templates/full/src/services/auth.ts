import { request, tokenStorage } from './http'
import type { SessionUser } from './types'

export interface SignInResult {
  token: string
  user: SessionUser
}

/** 登录：成功后写入 token，供后续请求携带 */
export async function signIn(username: string, password: string): Promise<SignInResult> {
  const result = await request<SignInResult>('/auth/login', {
    method: 'POST',
    body: { username, password },
  })
  tokenStorage.set(result.token)
  return result
}

export function fetchMe() {
  return request<SessionUser>('/auth/me')
}

export function updateProfile(payload: Partial<SessionUser>) {
  return request<SessionUser>('/auth/profile', { method: 'PATCH', body: payload })
}

export async function signOut() {
  try {
    await request('/auth/logout', { method: 'POST' })
  } finally {
    tokenStorage.clear()
  }
}