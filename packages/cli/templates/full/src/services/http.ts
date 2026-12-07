import { HttpError } from './error'
import { handleMock } from './mock/handlers'

export { HttpError }

/**
 * 数据适配层：页面只调用 request，Mock 与真实后端共用同一套入参/出参。
 * 接入真实接口时把 USE_MOCK 改成 false，并配置 API_BASE 即可。
 */
export const USE_MOCK = true
export const API_BASE = '/api'

const TOKEN_KEY = 'ew-full-token'

export const tokenStorage = {
  get(): string | null {
    if (typeof window === 'undefined') return null
    try {
      return window.localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      window.localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // 隐私模式下忽略持久化失败
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY)
    } catch {
      // ignore
    }
  },
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export interface RequestOptions {
  method?: HttpMethod
  query?: Record<string, unknown>
  body?: unknown
}



function buildQuery(query?: Record<string, unknown>) {
  if (!query) return ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    params.set(key, String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

/** 统一请求入口：Mock 模式下走本地处理器，否则走 fetch */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (USE_MOCK) return handleMock<T>(path, options)

  const response = await fetch(`${API_BASE}${path}${buildQuery(options.query)}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(tokenStorage.get() ? { Authorization: `Bearer ${tokenStorage.get()}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })

  if (!response.ok) {
    throw new HttpError(response.status, `请求失败：${response.status}`)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}