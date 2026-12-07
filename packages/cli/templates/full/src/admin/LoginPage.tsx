import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import {
  Alert,
  Button,
  Form,
  FormItem,
  InputField,
  PasswordField,
  cn,
  createForm,
  useLocale,
} from 'ew-solid-ui'
import { AuroraBackground, Lottie, lottieOrbit, lottieWordmark } from 'ew-solid-bits'
import type { AdminSignInValues, Auth } from './createAuth'

export interface LoginPageProps {
  auth: Auth
  title?: string
  subtitle?: string
  logo?: JSX.Element
  usernameLabel?: string
  passwordLabel?: string
  usernamePlaceholder?: string
  passwordPlaceholder?: string
  submitText?: string
  initialValues?: { username?: string; password?: string }
  /** 表单下方的补充内容，例如注册链接 */
  extra?: JSX.Element
  footer?: JSX.Element
  /** 是否渲染动态背景（bits 极光 + Lottie 波纹），默认 true */
  background?: boolean
  onSuccess?: () => void
  class?: string
}

/** 登录页：账号密码 + 必填校验 + 失败提示，登录逻辑由 Auth 提供 */
export function LoginPage(props: LoginPageProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'auth',
    'title',
    'subtitle',
    'logo',
    'usernameLabel',
    'passwordLabel',
    'usernamePlaceholder',
    'passwordPlaceholder',
    'submitText',
    'initialValues',
    'extra',
    'footer',
    'background',
    'onSuccess',
    'class',
  ])

  const [error, setError] = createSignal<string>()

  const form = createForm({
    initialValues: {
      username: '',
      password: '',
      ...(local.initialValues ?? {}),
    },
    rules: {
      username: [{ required: true, message: t.admin.usernameRequired }],
      password: [{ required: true, message: t.admin.passwordRequired }],
    },
    onSubmit: async values => {
      setError(undefined)
      try {
        const ok = await local.auth.signIn(values as AdminSignInValues)
        if (!ok) {
          setError(t.admin.signInFailed)
          return
        }
        local.onSuccess?.()
      } catch {
        setError(t.admin.signInFailed)
      }
    },
  })

  return (
    <div class={cn('ew-admin-login', local.class)}>
      <Show when={local.background !== false}>
        <div class="ew-admin-login__bg" aria-hidden="true">
          <AuroraBackground
            class="ew-admin-login__aurora"
            speed={28}
            blur={90}
            opacity={0.55}
            colors={['var(--ew-accent)', 'var(--ew-ok)', 'var(--ew-warn)']}
          />
          <Lottie class="ew-admin-login__lottie" data={lottieOrbit} loop speed={0.6} ariaLabel="EW" />
        </div>
      </Show>

      <div class="ew-admin-login__wordmark" aria-hidden="true">
        <Lottie data={lottieWordmark} loop speed={0.8} />
      </div>

      <div class="ew-admin-login__card">
        <div class="ew-admin-login__brand">
          <Show when={local.logo}>
            <span class="ew-admin-login__logo">{local.logo}</span>
          </Show>
          <h1 class="ew-admin-login__title">{local.title ?? t.admin.signInTitle}</h1>
          <p class="ew-admin-login__subtitle">{local.subtitle ?? t.admin.signInSubtitle}</p>
        </div>

        <Form form={form} layout="vertical" colon={false} class="ew-admin-login__form">
          <FormItem label={local.usernameLabel ?? t.admin.username} name="username" required>
            <InputField
              type="text"
              placeholder={local.usernamePlaceholder ?? t.admin.usernamePlaceholder}
              value={(form.values().username as string) ?? ''}
              onInput={form.field('username').onInput}
              onBlur={form.field('username').onBlur}
            />
          </FormItem>
          <FormItem label={local.passwordLabel ?? t.admin.password} name="password" required>
            <PasswordField
              placeholder={local.passwordPlaceholder ?? t.admin.passwordPlaceholder}
              value={(form.values().password as string) ?? ''}
              onInput={form.field('password').onInput}
              onBlur={form.field('password').onBlur}
            />
          </FormItem>

          <Show when={error()}>
            <Alert type="error" message={error()!} class="ew-admin-login__error" />
          </Show>

          <Button
            type="submit"
            variant="primary"
            block
            disabled={form.submitting()}
            class="ew-admin-login__submit"
          >
            {local.submitText ?? t.admin.signIn}
          </Button>
        </Form>

        <Show when={local.extra}>
          <div class="ew-admin-login__extra">{local.extra}</div>
        </Show>
      </div>

      <Show when={local.footer}>
        <div class="ew-admin-login__footer">{local.footer}</div>
      </Show>
    </div>
  )
}
