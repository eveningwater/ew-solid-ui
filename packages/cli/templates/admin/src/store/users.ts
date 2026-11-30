import { createSignal } from 'solid-js'

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'operator' | 'guest'
  createdAt: string
}

export const roleLabels: Record<User['role'], string> = {
  admin: '管理员',
  operator: '运营',
  guest: '访客',
}

/** 演示数据：接入后端时换成请求，保持 users / setUsers 两个导出即可 */
const [users, setUsers] = createSignal<User[]>([
  { id: '1', name: '林一', email: 'linyi@example.com', role: 'admin', createdAt: '2026-01-12' },
  { id: '2', name: '陈二', email: 'chener@example.com', role: 'operator', createdAt: '2026-02-03' },
  { id: '3', name: '张三', email: 'zhangsan@example.com', role: 'guest', createdAt: '2026-03-18' },
])

export { users, setUsers }
