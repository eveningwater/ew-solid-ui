import type { BadgeTone } from 'ew-solid-ui'
import { t } from '@/i18n'
import type {
  NotificationLevel,
  OrderStatus,
  ProductStatus,
  Role,
  UserStatus,
} from '@/services/types'

export const roleLabel = (role: Role) => t(`role.${role}`)

export const userStatusLabel = (status: UserStatus) => t(`userStatus.${status}`)

export const userStatusTone = (status: UserStatus): BadgeTone =>
  status === 'active' ? 'success' : 'muted'

export const orderStatusLabel = (status: OrderStatus) => t(`orderStatus.${status}`)

export const orderStatusTone = (status: OrderStatus): BadgeTone => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'paid':
      return 'primary'
    case 'shipped':
      return 'primary'
    case 'completed':
      return 'success'
    default:
      return 'muted'
  }
}

export const productStatusLabel = (status: ProductStatus) => t(`productStatus.${status}`)

export const productStatusTone = (status: ProductStatus): BadgeTone =>
  status === 'on' ? 'success' : 'muted'

export const notificationTone = (level: NotificationLevel): BadgeTone => {
  switch (level) {
    case 'success':
      return 'success'
    case 'warning':
      return 'warning'
    case 'error':
      return 'danger'
    default:
      return 'primary'
  }
}

export const notificationLabel = (level: NotificationLevel) => t(`notifications.level.${level}`)

/** 订单流转：待支付 → 已支付 → 已发货 → 已完成 */
export const NEXT_ORDER_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'paid',
  paid: 'shipped',
  shipped: 'completed',
}

export const money = (value: number) =>
  `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`