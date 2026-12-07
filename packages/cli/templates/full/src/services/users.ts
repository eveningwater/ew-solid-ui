import { request } from './http'
import type { PageResult, User, UserQuery } from './types'

export function fetchUsers(query: UserQuery) {
  return request<PageResult<User>>('/users', { query: { ...query } })
}

export function fetchUser(id: string) {
  return request<User>(`/users/${id}`)
}

export function createUser(payload: Partial<User>) {
  return request<User>('/users', { method: 'POST', body: payload })
}

export function updateUser(id: string, payload: Partial<User>) {
  return request<User>(`/users/${id}`, { method: 'PATCH', body: payload })
}

export function deleteUser(id: string) {
  return request<{ id: string }>(`/users/${id}`, { method: 'DELETE' })
}

export function deleteUsers(ids: string[]) {
  return request<{ deleted: number }>('/users/batch-delete', {
    method: 'POST',
    body: { ids },
  })
}