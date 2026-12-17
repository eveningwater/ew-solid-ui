import { createSignal } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'

export type FormValues = Record<string, unknown>

export interface FormRule<T extends object = FormValues> {
  required?: boolean
  /** 数字比较大小；字符串比较长度 / Numbers compare by value; strings compare by length */
  min?: number
  max?: number
  pattern?: RegExp
  type?: 'string' | 'number' | 'email' | 'url'
  /** 自定义校验；values 带出表单的泛型值 / Custom check; values carries the form's generic value type */
  validator?: (value: unknown, values: T) => string | void | Promise<string | void>
  message?: string
  /** 何时触发该规则，默认 blur / When this rule runs; defaults to blur */
  trigger?: 'input' | 'blur' | 'change'
}

export interface FormFieldBinding<T = string> {
  value: T
  onInput: (value: T) => void
  onBlur: () => void
  error?: string
}

export interface FormInstance<T extends object = FormValues> {
  values(): T
  errors(): Record<string, string | undefined>
  /** 字段绑定：字段名与值都跟随表单泛型 / Field binding; both the name and the value follow the form's generic */
  field<K extends keyof T & string>(name: K): FormFieldBinding<T[K]>
  setField<K extends keyof T & string>(name: K, value: T[K]): void
  setValues(patch: Partial<T>): void
  validate(): Promise<boolean>
  validateField(name: keyof T & string): Promise<boolean>
  reset(): void
  submit(): void
  submitting(): boolean
}

export interface FormConfig<T extends object = FormValues> {
  initialValues?: T
  /**
   * 规则按字段名索引，字段名不跟着 T 收口：动态表单的字段常常不在 initialValues 里，
   * 用 NoInfer 让泛型只从 initialValues 推断，rest 的 key 检查交给 field() 那一层。
   * Rules are keyed by field name and the keys stay loose: dynamic forms add fields that are not
   * in initialValues. NoInfer keeps T inferring from initialValues only, while field() still
   * type-checks the names that matter.
   */
  rules?: Record<string, FormRule<NoInfer<T>>[]>
  onSubmit?: (values: NoInfer<T>) => void | Promise<void>
}

/**
 * 任意表单实例：带具体泛型的实例在「只按字符串名读写」的地方（Form / FormItem / 测试辅助）
 * 统一按这个视图接收。泛型表单实例在 T 上是不变的，用 unknown 形的视图接不住，这里退到 any。
 * Any form instance: places that read and write by string name (Form / FormItem / test helpers)
 * accept this view. A generic instance is invariant in T, so a non-any view cannot take it.
 */
export type AnyFormInstance = FormInstance<any>

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^https?:\/\/[^\s]+$/i

async function runRules<T extends object>(
  rules: FormRule<T>[],
  value: unknown,
  values: T,
): Promise<string | undefined> {
  for (const rule of rules) {
    if (rule.required && isEmpty(value)) return rule.message ?? '该字段为必填项'
    if (isEmpty(value)) continue

    if (rule.type === 'email' && !EMAIL_RE.test(String(value))) {
      return rule.message ?? '邮箱格式不正确'
    }
    if (rule.type === 'url' && !URL_RE.test(String(value))) {
      return rule.message ?? '链接格式不正确'
    }
    if (rule.type === 'number' && Number.isNaN(Number(value))) {
      return rule.message ?? '请输入数字'
    }

    const numeric = isNumber(value)
    if (rule.min !== undefined) {
      const tooSmall = numeric ? value < rule.min : String(value).length < rule.min
      if (tooSmall) return rule.message ?? (numeric ? `不能小于 ${rule.min}` : `长度不能小于 ${rule.min}`)
    }
    if (rule.max !== undefined) {
      const tooLarge = numeric ? value > rule.max : String(value).length > rule.max
      if (tooLarge) return rule.message ?? (numeric ? `不能大于 ${rule.max}` : `长度不能超过 ${rule.max}`)
    }
    if (rule.pattern && !rule.pattern.test(String(value))) {
      return rule.message ?? '格式不正确'
    }
    if (rule.validator) {
      const result = await rule.validator(value, values)
      if (result) return result
    }
  }
  return undefined
}

/**
 * 表单状态与校验：值 / 错误 / 字段绑定 / 整体校验 / 重置 / 提交。
 * Form state and validation: values, errors, field bindings, whole-form validation, reset and submit.
 * 与 DOM 解耦，可独立测试；Form 组件只负责布局与提交拦截。
 * Decoupled from the DOM and independently testable; the Form component only handles layout and submit interception.
 */
export function createForm<T extends object = FormValues>(
  config: FormConfig<T> = {},
): FormInstance<T> {
  const initialValues = { ...(config.initialValues ?? {}) } as T
  const [values, setValuesSignal] = createSignal<T>({ ...initialValues })
  const [errors, setErrors] = createSignal<Record<string, string | undefined>>({})
  const [submitting, setSubmitting] = createSignal(false)

  const setField = <K extends keyof T & string>(name: K, value: T[K]) => {
    setValuesSignal(prev => ({ ...prev, [name]: value }) as T)
  }

  const setValues = (patch: Partial<T>) => {
    setValuesSignal(prev => ({ ...prev, ...patch }) as T)
  }

  const validateField = async (name: keyof T & string) => {
    const rules = config.rules?.[name] ?? []
    const message = await runRules<T>(rules, values()[name], values())
    setErrors(prev => ({ ...prev, [name]: message }))
    return !message
  }

  const validate = async () => {
    const names = Object.keys(config.rules ?? {}) as (keyof T & string)[]
    const results = await Promise.all(names.map(name => validateField(name)))
    return results.every(Boolean)
  }

  const reset = () => {
    setValuesSignal(() => ({ ...initialValues } as T))
    setErrors({})
  }

  const submit = () => {
    void (async () => {
      setSubmitting(true)
      try {
        if (await validate()) await config.onSubmit?.(values())
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const field = <K extends keyof T & string>(name: K): FormFieldBinding<T[K]> => ({
    value: values()[name],
    onInput: value => {
      setField(name, value)
      const triggerInput = config.rules?.[name]?.some(rule => rule.trigger === 'input')
      if (triggerInput) void validateField(name)
    },
    onBlur: () => {
      void validateField(name)
    },
    error: errors()[name],
  })

  return {
    values,
    errors,
    field,
    setField,
    setValues,
    validate,
    validateField,
    reset,
    submit,
    submitting,
  }
}
