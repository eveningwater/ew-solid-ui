import type {
  AppNotification,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SessionUser,
  User,
  UserStatus,
} from '../types'

/**
 * 本地 Mock 数据库：数据落在 localStorage，刷新后保留。
 * 想恢复初始数据调用 resetDb()，或在「系统设置」页点击重置。
 */
const DB_KEY = 'ew-full-db-v1'
const SESSION_KEY = 'ew-full-session'

export interface Database {
  users: User[]
  orders: Order[]
  products: Product[]
  notifications: AppNotification[]
}

const SURNAMES = ['林', '陈', '张', '李', '王', '赵', '周', '吴', '徐', '孙', '胡', '朱']
const GIVEN_NAMES = ['一', '二', '三', '若曦', '子墨', '思远', '雨桐', '嘉禾', '明轩', '安然']
const DEPARTMENTS = ['技术部', '运营部', '市场部', '客服部', '财务部']
const CATEGORIES = ['数码', '家居', '服饰', '食品', '美妆', '图书']
const PRODUCT_NAMES: Record<string, string[]> = {
  数码: ['无线降噪耳机', '机械键盘', '便携显示器', '磁吸充电宝', '智能手表'],
  家居: ['原木书桌', '记忆棉枕', '香薰加湿器', '折叠收纳箱', '亚麻四件套'],
  服饰: ['重磅棉T恤', '轻薄防晒衣', '通勤双肩包', '羊毛围巾', '软底乐福鞋'],
  食品: ['手冲咖啡豆', '坚果礼盒', '低糖燕麦片', '山野蜂蜜', '冻干水果'],
  美妆: ['氨基酸洁面', '微光唇釉', '修护面霜', '清透防晒', '控油散粉'],
  图书: ['设计中的设计', '代码整洁之道', '深入浅出 Node', '人类简史', '东京梦华录'],
}
const ORDER_STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'completed', 'cancelled']

/** 固定种子的伪随机，保证每次初始化数据一致 */
let seed = 20260101
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
const pick = <T>(list: T[]): T => list[Math.floor(random() * list.length)]
const int = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min

const pad = (value: number) => String(value).padStart(2, '0')

function dateBefore(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function timeBefore(days: number, hour: number) {
  return `${dateBefore(days)} ${pad(hour)}:${pad(int(0, 59))}`
}

function createUsers(): User[] {
  return Array.from({ length: 30 }, (_, index) => {
    const name = `${pick(SURNAMES)}${pick(GIVEN_NAMES)}`
    const role = index === 0 ? 'admin' : index % 7 === 0 ? 'viewer' : 'operator'
    const status: UserStatus = index % 11 === 0 ? 'disabled' : 'active'
    return {
      id: `u_${String(index + 1).padStart(3, '0')}`,
      name,
      email: `user${index + 1}@example.com`,
      phone: `13${int(100000000, 999999999)}`,
      role,
      status,
      department: pick(DEPARTMENTS),
      createdAt: dateBefore(int(1, 180)),
    }
  })
}

function createProducts(): Product[] {
  return Array.from({ length: 24 }, (_, index) => {
    const category = CATEGORIES[index % CATEGORIES.length]
    const names = PRODUCT_NAMES[category]
    return {
      id: `p_${String(index + 1).padStart(3, '0')}`,
      name: names[index % names.length],
      category,
      price: int(29, 1899),
      stock: int(0, 320),
      status: index % 9 === 0 ? 'off' : 'on',
      description: `${category}分类下的热销商品，适合作为后台示例数据。`,
      createdAt: dateBefore(int(1, 240)),
    }
  })
}

function createOrders(products: Product[]): Order[] {
  return Array.from({ length: 60 }, (_, index) => {
    const count = int(1, 3)
    const items: OrderItem[] = Array.from({ length: count }, () => {
      const product = pick(products)
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: int(1, 4),
      }
    })
    const amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const days = int(0, 45)
    return {
      id: `o_${String(index + 1).padStart(3, '0')}`,
      no: `NO${dateBefore(days).replaceAll('-', '')}${String(index + 1).padStart(3, '0')}`,
      customer: `${pick(SURNAMES)}${pick(GIVEN_NAMES)}`,
      phone: `13${int(100000000, 999999999)}`,
      amount,
      status: pick(ORDER_STATUSES),
      items,
      remark: index % 5 === 0 ? '客户备注：工作日送货，提前电话联系。' : undefined,
      createdAt: timeBefore(days, int(9, 20)),
      updatedAt: timeBefore(Math.max(0, days - int(0, 1)), int(9, 20)),
    }
  })
}

function createNotifications(): AppNotification[] {
  const list: Omit<AppNotification, 'id' | 'createdAt'>[] = [
    {
      title: '系统升级完成',
      content: '后台已升级到最新版本，新增订单批量导出与权限校验。',
      level: 'success',
      read: false,
    },
    {
      title: '有 3 笔订单待发货',
      content: '请及时处理已支付超过 24 小时的订单，避免超时。',
      level: 'warning',
      read: false,
    },
    {
      title: '库存预警',
      content: '「无线降噪耳机」库存低于 10 件，建议尽快补货。',
      level: 'error',
      read: false,
    },
    {
      title: '本周经营周报',
      content: '本周订单量环比增长 12%，客单价保持稳定。',
      level: 'info',
      read: true,
    },
    {
      title: '新成员加入',
      content: '运营部新增 2 位成员，已分配「运营」角色。',
      level: 'info',
      read: true,
    },
    {
      title: '数据备份成功',
      content: '每日数据备份已完成，可在系统设置中查看记录。',
      level: 'success',
      read: true,
    },
  ]

  return list.map((item, index) => ({
    ...item,
    id: `n_${String(index + 1).padStart(3, '0')}`,
    createdAt: timeBefore(index, int(9, 18)),
  }))
}

export function createSeed(): Database {
  seed = 20260101
  const users = createUsers()
  const products = createProducts()
  return {
    users,
    orders: createOrders(products),
    products,
    notifications: createNotifications(),
  }
}

let cached: Database | undefined

export function getDb(): Database {
  if (cached) return cached
  if (typeof window === 'undefined') {
    cached = createSeed()
    return cached
  }
  try {
    const raw = window.localStorage.getItem(DB_KEY)
    cached = raw ? (JSON.parse(raw) as Database) : createSeed()
  } catch {
    cached = createSeed()
  }
  saveDb()
  return cached
}

export function saveDb() {
  if (!cached || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(cached))
  } catch {
    // 超配额时忽略，内存数据仍然生效
  }
}

export function resetDb() {
  cached = createSeed()
  saveDb()
}

export function readSession(): SessionUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

export function writeSession(user: SessionUser | null) {
  if (typeof window === 'undefined') return
  try {
    if (user) window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else window.localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

export function nextId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(random() * 1000)}`
}

export function now() {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}