import { request } from './http'
import type { DashboardStats } from './types'

export interface DashboardTrend {
  categories: string[]
  revenue: number[]
  orders: number[]
}

export function fetchDashboardStats() {
  return request<DashboardStats>('/dashboard/stats')
}

export function fetchDashboardTrend() {
  return request<DashboardTrend>('/dashboard/trend')
}

export function resetMockData() {
  return request<{ ok: boolean }>('/system/reset', { method: 'POST' })
}