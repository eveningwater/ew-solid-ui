import { Show, createContext, useContext, type JSX } from 'solid-js'
import { createAuth, type Auth } from '@/admin'
import * as authService from '@/services/auth'
import type { Permission, Role, SessionUser } from '@/services/types'

/**
 * 登录态：createAuth 负责持久化与角色/权限判断，
 * 登录校验走 services/auth，换成真实接口时只改 service。
 */
export const auth: Auth = createAuth({
  storageKey: 'ew-full-auth',
  onSignIn: async values => {
    const { user } = await authService.signIn(values.username, values.password)
    return user
  },
  onSignOut: () => {
    void authService.signOut()
  },
})

const AuthContext = createContext<Auth | undefined>(undefined)

export function AuthProvider(props: { children?: JSX.Element }) {
  return <AuthContext.Provider value={auth}>{props.children}</AuthContext.Provider>
}

export function useAuth(): Auth {
  return useContext(AuthContext) ?? auth
}

/** 当前登录用户（附带业务字段） */
export function useSession(): () => SessionUser | null {
  const current = useAuth()
  return () => current.user() as SessionUser | null
}

export interface Access {
  can: (permission?: Permission | Permission[]) => boolean
  is: (role?: Role | Role[]) => boolean
  user: () => SessionUser | null
}

export function useAccess(): Access {
  const current = useAuth()
  return {
    can: permission => current.hasPermission(permission),
    is: role => current.hasRole(role),
    user: () => current.user() as SessionUser | null,
  }
}

export interface CanProps {
  permission?: Permission | Permission[]
  role?: Role | Role[]
  fallback?: JSX.Element
  children: JSX.Element
}

/** 按钮级权限：<Can permission="user:delete">…</Can> */
export function Can(props: CanProps) {
  const access = useAccess()
  const allowed = () => access.can(props.permission) && access.is(props.role)
  return <Show when={allowed()} fallback={props.fallback}>{props.children}</Show>
}