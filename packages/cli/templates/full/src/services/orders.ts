import { request } from './http'
import type { Order, OrderQuery, OrderStatus, PageResult } from './types'

export function fetchOrders(query: OrderQuery) {
  return request<PageResult<Order>>('/orders', { query: { ...query } })
}

export function fetchOrder(id: string) {
  return request<Order>(`/orders/${id}`)
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  return request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: { status } })
}