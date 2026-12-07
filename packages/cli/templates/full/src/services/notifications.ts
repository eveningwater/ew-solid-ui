import { request } from './http'
import type { AppNotification } from './types'

export function fetchNotifications() {
  return request<{ list: AppNotification[]; unread: number }>('/notifications')
}

export function fetchUnreadCount() {
  return request<{ count: number }>('/notifications/unread')
}

export function markNotificationRead(id: string) {
  return request<AppNotification>(`/notifications/${id}/read`, { method: 'POST' })
}

export function markAllNotificationsRead() {
  return request<{ unread: number }>('/notifications/read-all', { method: 'POST' })
}