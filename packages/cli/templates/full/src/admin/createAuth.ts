import { createSignal, type Accessor } from 'solid-js'

/** 后台用户：roles / permissions 用于菜单与按钮级权限 */
export interface AdminUser {
  id?: string
  name: string
  avatar?: string
  email?: string
  roles?: string[]
  permissions?: string[]
  [key: string]: unknown
}

export interface AdminSignInValues {
  username: string
  password: string
  [key: string]: string
}

/** 与 localStorage 同构的最小存储接口，便于 SSR / 测试替换 */
export interface AuthStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export interface CreateAuthOptions {
  /** 持久化 key，默认 ew-admin-auth */
  storageKey?: string
  /** 自定义存储；传 false 关闭持久化 */
  storage?: AuthStorage | false
  initialUser?: AdminUser | null
  /** 自定义登录校验：返回用户表示成功，返回空值表示失败 */
  onSignIn?: (
    values: AdminSignInValues,
  ) => AdminUser | null | undefined | Promise<AdminUser | null | undefined>
  onSignOut?: () => void
}

export interface Auth {
  user: Accessor<AdminUser | null>
  isAuthenticated: Accessor<boolean>
  signIn: (values: AdminSignInValues) => Promise<boolean>
  signOut: () => void
  /** 拥有任意一个角色即通过；不传角色时返回 true */
  hasRole: (role?: string | string[]) => boolean
  /** 拥有任意一个权限即通过；不传权限时返回 true */
  hasPermission: (permission?: string | string[]) => boolean
  setUser: (user: AdminUser | null) => void
}

const DEFAULT_STORAGE_KEY = 'ew-admin-auth'

function defaultStorage(): AuthStorage | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

function normalize(value?: string | string[]): string[] {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

/**
 * 登录态：signal 持有当前用户，按需写入 localStorage。
 * 不依赖任何路由，配合 ew-solid-ui-admin/router 使用时可做守卫。
 */
export function createAuth(options: CreateAuthOptions = {}): Auth {
  const storage = options.storage === false ? undefined : (options.storage ?? defaultStorage())
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY

  const readInitial = (): AdminUser | null => {
    if (options.initialUser !== undefined) return options.initialUser
    if (!storage) return null
    try {
      const raw = storage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as AdminUser) : null
    } catch {
      return null
    }
  }

  const [user, setUserSignal] = createSignal<AdminUser | null>(readInitial())

  const persist = (next: AdminUser | null) => {
    if (!storage) return
    try {
      if (next) storage.setItem(storageKey, JSON.stringify(next))
      else storage.removeItem(storageKey)
    } catch {
      // 隐私模式或超配额时忽略持久化失败，内存态仍然生效
    }
  }

  const setUser = (next: AdminUser | null) => {
    setUserSignal(next)
    persist(next)
  }

  const signIn = async (values: AdminSignInValues) => {
    const next = options.onSignIn
      ? await options.onSignIn(values)
      : ({ name: values.username } as AdminUser)
    if (!next) return false
    setUser(next)
    return true
  }

  const signOut = () => {
    setUser(null)
    options.onSignOut?.()
  }

  const hasRole = (role?: string | string[]) => {
    const required = normalize(role)
    if (required.length === 0) return true
    const owned = user()?.roles ?? []
    return required.some(item => owned.includes(item))
  }

  const hasPermission = (permission?: string | string[]) => {
    const required = normalize(permission)
    if (required.length === 0) return true
    const owned = user()?.permissions ?? []
    return required.some(item => owned.includes(item))
  }

  return {
    user,
    isAuthenticated: () => user() !== null,
    signIn,
    signOut,
    hasRole,
    hasPermission,
    setUser,
  }
}
