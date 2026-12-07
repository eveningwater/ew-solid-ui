import { permissionsOf } from '@/auth/access'
import { HttpError } from '../error'
import type { RequestOptions } from '../http'
import type {
  AppNotification,
  DashboardStats,
  Order,
  OrderItem,
  OrderQuery,
  OrderStatus,
  PageQuery,
  PageResult,
  Product,
  ProductQuery,
  ProductStatus,
  Role,
  SessionUser,
  User,
  UserQuery,
  UserStatus,
} from '../types'
import {
  getDb,
  nextId,
  now,
  readSession,
  resetDb,
  saveDb,
  writeSession,
} from './db'

/** 模拟网络延迟，方便观察加载态与骨架屏 */
const wait = (ms = 260) => new Promise(resolve => setTimeout(resolve, ms))

interface MockAccount {
  password: string
  user: SessionUser
}

const ACCOUNTS: Record<string, MockAccount> = {
  admin: {
    password: 'admin123',
    user: {
      id: 'u_000',
      name: '林一',
      username: 'admin',
      email: 'admin@example.com',
      department: '技术部',
      bio: '负责后台与基础组件建设。',
      roles: ['admin'],
      permissions: permissionsOf(['admin']),
    },
  },
  operator: {
    password: 'operator123',
    user: {
      id: 'u_0001',
      name: '陈二',
      username: 'operator',
      email: 'operator@example.com',
      department: '运营部',
      bio: '负责订单与商品运营。',
      roles: ['operator'],
      permissions: permissionsOf(['operator']),
    },
  },
  viewer: {
    password: 'viewer123',
    user: {
      id: 'u_0002',
      name: '张三',
      username: 'viewer',
      email: 'viewer@example.com',
      department: '客服部',
      bio: '只读账号，用于查看数据。',
      roles: ['viewer'],
      permissions: permissionsOf(['viewer']),
    },
  },
}

function paginate<T>(list: T[], query: PageQuery): PageResult<T> {
  const page = Math.max(1, Number(query.page ?? 1))
  const pageSize = Math.max(1, Number(query.pageSize ?? 10))
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  }
}

function includesKeyword(keyword: string | undefined, values: (string | number | undefined)[]) {
  const text = (keyword ?? '').trim().toLowerCase()
  if (!text) return true
  return values.some(value => String(value ?? '').toLowerCase().includes(text))
}

function requireSession(): SessionUser {
  const session = readSession()
  if (!session) throw new HttpError(401, '登录已过期，请重新登录')
  return session
}

function normalizeRole(value: unknown): Role | undefined {
  return value === 'admin' || value === 'operator' || value === 'viewer' ? value : undefined
}

function sortByCreatedAt<T extends { createdAt: string }>(list: T[]) {
  return [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

function findUser(id: string) {
  const user = getDb().users.find(item => item.id === id)
  if (!user) throw new HttpError(404, '用户不存在')
  return user
}

function findOrder(id: string) {
  const order = getDb().orders.find(item => item.id === id)
  if (!order) throw new HttpError(404, '订单不存在')
  return order
}

function findProduct(id: string) {
  const product = getDb().products.find(item => item.id === id)
  if (!product) throw new HttpError(404, '商品不存在')
  return product
}

function dashboardStats(): DashboardStats {
  const db = getDb()
  const valid = db.orders.filter(order => order.status !== 'cancelled')
  return {
    users: db.users.length,
    orders: db.orders.length,
    revenue: valid.reduce((sum, order) => sum + order.amount, 0),
    pending: db.orders.filter(order => order.status === 'pending').length,
    growth: { users: 8.2, orders: 12.4, revenue: 6.8 },
  }
}

/** 最近 7 天订单量与销售额，用于图表页 */
function dashboardTrend() {
  const db = getDb()
  const categories: string[] = []
  const revenue: number[] = []
  const orders: number[] = []

  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - index)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`
    categories.push(key.slice(5).replace('-', '/'))
    const daily = db.orders.filter(order => order.createdAt.startsWith(key))
    orders.push(daily.length)
    revenue.push(daily.reduce((sum, order) => sum + order.amount, 0))
  }

  return { categories, revenue, orders }
}

function listUsers(query: UserQuery): PageResult<User> {
  const role = normalizeRole(query.role)
  const status = query.status === 'active' || query.status === 'disabled' ? query.status : undefined
  const list = getDb()
    .users.filter(user => (role ? user.role === role : true))
    .filter(user => (status ? user.status === status : true))
    .filter(user => includesKeyword(query.keyword, [user.name, user.email, user.phone, user.department]))
  return paginate(sortByCreatedAt(list), query)
}

function listOrders(query: OrderQuery): PageResult<Order> {
  const status = query.status as OrderStatus | undefined
  const list = getDb()
    .orders.filter(order => (status ? order.status === status : true))
    .filter(order => includesKeyword(query.keyword, [order.no, order.customer, order.phone]))
  return paginate(sortByCreatedAt(list), query)
}

function listProducts(query: ProductQuery): PageResult<Product> {
  const status = query.status === 'on' || query.status === 'off' ? query.status : undefined
  const list = getDb()
    .products.filter(product => (query.category ? product.category === query.category : true))
    .filter(product => (status ? product.status === status : true))
    .filter(product => includesKeyword(query.keyword, [product.name, product.category]))
  return paginate(sortByCreatedAt(list), query)
}

function listNotifications() {
  const list = sortByCreatedAt(getDb().notifications)
  return { list, unread: list.filter(item => !item.read).length }
}

function createUser(body: Partial<User>): User {
  const db = getDb()
  const user: User = {
    id: nextId('u'),
    name: body.name ?? '未命名用户',
    email: body.email ?? '',
    phone: body.phone ?? '',
    role: normalizeRole(body.role) ?? 'operator',
    status: (body.status as UserStatus) ?? 'active',
    department: body.department ?? '运营部',
    avatar: body.avatar,
    createdAt: now().slice(0, 10),
  }
  db.users.unshift(user)
  saveDb()
  return user
}

function updateUser(id: string, body: Partial<User>): User {
  const db = getDb()
  const current = findUser(id)
  const next: User = {
    ...current,
    ...body,
    id: current.id,
    role: normalizeRole(body.role) ?? current.role,
    status: (body.status as UserStatus) ?? current.status,
  }
  db.users = db.users.map(user => (user.id === id ? next : user))
  saveDb()
  return next
}

function createProduct(body: Partial<Product>): Product {
  const db = getDb()
  const product: Product = {
    id: nextId('p'),
    name: body.name ?? '未命名商品',
    category: body.category ?? '数码',
    price: Number(body.price ?? 0),
    stock: Number(body.stock ?? 0),
    status: (body.status as ProductStatus) ?? 'on',
    cover: body.cover,
    description: body.description,
    createdAt: now().slice(0, 10),
  }
  db.products.unshift(product)
  saveDb()
  return product
}

function updateProduct(id: string, body: Partial<Product>): Product {
  const db = getDb()
  const current = findProduct(id)
  const next: Product = {
    ...current,
    ...body,
    id: current.id,
    price: body.price === undefined ? current.price : Number(body.price),
    stock: body.stock === undefined ? current.stock : Number(body.stock),
    status: (body.status as ProductStatus) ?? current.status,
  }
  db.products = db.products.map(product => (product.id === id ? next : product))
  saveDb()
  return next
}

function updateOrderStatus(id: string, status: OrderStatus): Order {
  const db = getDb()
  const current = findOrder(id)
  const next: Order = { ...current, status, updatedAt: now() }
  db.orders = db.orders.map(order => (order.id === id ? next : order))
  saveDb()
  return next
}

/** Mock 路由：返回与真实接口一致的数据结构 */
export async function handleMock<T>(path: string, options: RequestOptions = {}): Promise<T> {
  await wait()
  const method = options.method ?? 'GET'
  const query = (options.query ?? {}) as Record<string, string>
  const body = (options.body ?? {}) as Record<string, unknown>
  const segments = path.split('/').filter(Boolean)

  // ===== 鉴权 =====
  if (segments[0] === 'auth') {
    if (segments[1] === 'login' && method === 'POST') {
      const username = String(body.username ?? '')
      const password = String(body.password ?? '')
      const account = ACCOUNTS[username]
      if (!account || account.password !== password) {
        throw new HttpError(401, '账号或密码错误')
      }
      const session: SessionUser = { ...account.user }
      writeSession(session)
      return { token: `mock-token-${username}-${Date.now()}`, user: session } as T
    }
    if (segments[1] === 'me') return requireSession() as T
    if (segments[1] === 'logout' && method === 'POST') {
      writeSession(null)
      return { ok: true } as T
    }
    if (segments[1] === 'profile' && method === 'PATCH') {
      const session = requireSession()
      const next: SessionUser = {
        ...session,
        name: body.name === undefined ? session.name : String(body.name),
        email: body.email === undefined ? session.email : String(body.email),
        avatar: body.avatar === undefined ? session.avatar : String(body.avatar),
        bio: body.bio === undefined ? session.bio : String(body.bio),
        department: body.department === undefined ? session.department : String(body.department),
      }
      writeSession(next)
      return next as T
    }
  }

  // ===== 仪表盘 =====
  if (segments[0] === 'dashboard') {
    if (segments[1] === 'stats') return dashboardStats() as T
    if (segments[1] === 'trend') return dashboardTrend() as T
  }

  // ===== 通知 =====
  if (segments[0] === 'notifications') {
    if (segments[1] === 'unread') {
      const { unread } = listNotifications()
      return { count: unread } as T
    }
    if (segments[1] === 'read-all' && method === 'POST') {
      const db = getDb()
      db.notifications = db.notifications.map(item => ({ ...item, read: true }))
      saveDb()
      return { unread: 0 } as T
    }
    if (segments[1] && segments[2] === 'read' && method === 'POST') {
      const db = getDb()
      const id = segments[1]
      db.notifications = db.notifications.map(item =>
        item.id === id ? { ...item, read: true } : item,
      )
      saveDb()
      const target = db.notifications.find(item => item.id === id)
      if (!target) throw new HttpError(404, '通知不存在')
      return target as T
    }
    if (method === 'GET') return listNotifications() as T
  }

  // ===== 用户 =====
  if (segments[0] === 'users') {
    if (method === 'GET' && segments.length === 1) return listUsers(query) as T
    if (method === 'GET' && segments[1]) return findUser(segments[1]) as T
    if (method === 'POST' && segments[1] === 'batch-delete') {
      const ids = Array.isArray(body.ids) ? body.ids.map(String) : []
      const db = getDb()
      const before = db.users.length
      db.users = db.users.filter(user => !ids.includes(user.id))
      saveDb()
      return { deleted: before - db.users.length } as T
    }
    if (method === 'POST' && segments.length === 1) return createUser(body) as T
    if (method === 'PATCH' && segments[1]) return updateUser(segments[1], body) as T
    if (method === 'DELETE' && segments[1]) {
      const db = getDb()
      const id = segments[1]
      findUser(id)
      db.users = db.users.filter(user => user.id !== id)
      saveDb()
      return { id } as T
    }
  }

  // ===== 订单 =====
  if (segments[0] === 'orders') {
    if (method === 'GET' && segments.length === 1) return listOrders(query) as T
    if (method === 'GET' && segments[1]) return findOrder(segments[1]) as T
    if (method === 'PATCH' && segments[2] === 'status') {
      const status = body.status as OrderStatus
      return updateOrderStatus(segments[1], status) as T
    }
  }

  // ===== 商品 =====
  if (segments[0] === 'products') {
    if (method === 'GET' && segments.length === 1) return listProducts(query) as T
    if (method === 'GET' && segments[1]) return findProduct(segments[1]) as T
    if (method === 'POST' && segments.length === 1) return createProduct(body) as T
    if (method === 'PATCH' && segments[1]) return updateProduct(segments[1], body) as T
    if (method === 'DELETE' && segments[1]) {
      const db = getDb()
      const id = segments[1]
      findProduct(id)
      db.products = db.products.filter(product => product.id !== id)
      saveDb()
      return { id } as T
    }
  }

  // ===== 调试 =====
  if (segments[0] === 'system' && segments[1] === 'reset' && method === 'POST') {
    resetDb()
    return { ok: true } as T
  }

  throw new HttpError(404, `Mock 接口不存在：${method} ${path}`)
}

export type { AppNotification, OrderItem }