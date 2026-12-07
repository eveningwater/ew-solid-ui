import type { Permission, Role } from '@/services/types'

/**
 * 角色与权限映射：真实项目里以服务端返回为准，
 * 这里给 Mock 登录与前端兜底使用。
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    'user:read',
    'user:write',
    'user:delete',
    'order:read',
    'order:write',
    'product:read',
    'product:write',
    'notification:read',
    'setting:write',
  ],
  operator: [
    'user:read',
    'order:read',
    'order:write',
    'product:read',
    'product:write',
    'notification:read',
  ],
  viewer: ['user:read', 'order:read', 'product:read', 'notification:read'],
}

export const ROLES: Role[] = ['admin', 'operator', 'viewer']

/** 汇总角色对应权限并去重 */
export function permissionsOf(roles: Role[]): Permission[] {
  const set = new Set<Permission>()
  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role] ?? []) set.add(permission)
  }
  return [...set]
}