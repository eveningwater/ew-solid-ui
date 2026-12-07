import { Show, splitProps } from 'solid-js'
import { Button, type ButtonProps } from 'ew-solid-ui'
import type { Auth } from './createAuth'

export interface AuthButtonProps extends ButtonProps {
  auth: Auth
  /** 需要任意一个角色；不传表示不校验 */
  roles?: string | string[]
  /** 需要任意一个权限；不传表示不校验 */
  permissions?: string | string[]
}

/** 权限按钮：角色 / 权限不满足时不渲染，其余属性透传给 Button */
export function AuthButton(props: AuthButtonProps) {
  const [local, rest] = splitProps(props, ['auth', 'roles', 'permissions'])

  return (
    <Show when={local.auth.hasRole(local.roles) && local.auth.hasPermission(local.permissions)}>
      <Button {...rest} />
    </Show>
  )
}
