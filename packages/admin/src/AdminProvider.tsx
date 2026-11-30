import type { JSX } from 'solid-js'
import { ConfirmHost, Toasts } from 'ew-solid-ui'

export interface AdminProviderProps {
  children?: JSX.Element
}

/**
 * 后台运行时容器：挂载 confirmDialog 与 toast 宿主。
 * 应用根节点渲染一次，即可直接使用 CrudTable 等组件的确认与提示能力。
 */
export function AdminProvider(props: AdminProviderProps) {
  return (
    <>
      {props.children}
      <ConfirmHost />
      <Toasts />
    </>
  )
}
