/**
 * 部署到子路径时（如 /full/），useLocation 返回的 pathname 仍带 base，
 * 而路由表与页签 key 都是应用内部路径，统一在这里剥掉。
 */
export const appBase = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function stripBase(pathname: string): string {
  if (!appBase) return pathname
  if (pathname === appBase) return '/'
  return pathname.startsWith(`${appBase}/`) ? pathname.slice(appBase.length) : pathname
}