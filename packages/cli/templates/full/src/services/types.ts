/** 业务模型：页面只依赖这里的类型，接入真实后端时保持字段一致即可 */

export type Role = 'admin' | 'operator' | 'viewer'

export type Permission =
  | 'user:read'
  | 'user:write'
  | 'user:delete'
  | 'order:read'
  | 'order:write'
  | 'product:read'
  | 'product:write'
  | 'notification:read'
  | 'setting:write'

export type UserStatus = 'active' | 'disabled'

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'

export type ProductStatus = 'on' | 'off'

export type NotificationLevel = 'info' | 'success' | 'warning' | 'error'

export interface SessionUser {
  id: string
  name: string
  username: string
  email: string
  avatar?: string
  bio?: string
  department?: string
  roles: Role[]
  permissions: Permission[]
  /** 兼容 AdminUser 的开放字段 */
  [key: string]: unknown
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: Role
  status: UserStatus
  department: string
  avatar?: string
  createdAt: string
}

export interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  no: string
  customer: string
  phone: string
  amount: number
  status: OrderStatus
  items: OrderItem[]
  remark?: string
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  cover?: string
  description?: string
  createdAt: string
}

export interface AppNotification {
  id: string
  title: string
  content: string
  level: NotificationLevel
  read: boolean
  createdAt: string
}

/** 分页结果统一结构 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface PageQuery {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface UserQuery extends PageQuery {
  role?: string
  status?: string
}

export interface OrderQuery extends PageQuery {
  status?: string
}

export interface ProductQuery extends PageQuery {
  category?: string
  status?: string
}

export interface DashboardStats {
  users: number
  orders: number
  revenue: number
  pending: number
  growth: {
    users: number
    orders: number
    revenue: number
  }
}