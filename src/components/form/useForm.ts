import { createSignal } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'

export type FormValues = Record<string, unknown>

export interface FormRule {
  required?: boolean
  /** 数字比较大小；字符串比较长度 / Numbers compare by value; strings compare by length */
  min?: number
  max?: number
  pattern?: RegExp
  type?: 'string' | 'number' | 'email' | 'url'
  validator?: (value: unknown, values: FormValues) => string | void | Promise<string | void>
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

export interface FormInstance {
  values: () => FormValues
  errors: () => Record<string, string | undefined>
  field: <T = string>(name: string) => FormFieldBinding<T>
  setField: (name: string, value: unknown) => void
  setValues: (patch: FormValues) => void
  validate: () => Promise<boolean>
  validateField: (name: string) => Promise<boolean>
  reset: () => void
  submit: () => void
  submitting: () => boolean
}

export interface FormConfig {
  initialValues?: FormValues
  rules?: Record<string, FormRule[]>
  onSubmit?: (values: FormValues) => void | Promise<void>
}

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^https?:\/\/[^\s]+$/i

async function runRules(
  rules: FormRule[],
  value: unknown,
  values: FormValues,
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
export function createForm(config: FormConfig = {}): FormInstance {
  const initialValues: FormValues = { ...(config.initialValues ?? {}) }
  const [values, setValuesSignal] = createSignal<FormValues>({ ...initialValues })
  const [errors, setErrors] = createSignal<Record<string, string | undefined>>({})
  const [submitting, setSubmitting] = createSignal(false)

  const setField = (name: string, value: unknown) => {
    setValuesSignal(prev => ({ ...prev, [name]: value }))
  }

  const setValues = (patch: FormValues) => {
    setValuesSignal(prev => ({ ...prev, ...patch }))
  }

  const validateField = async (name: string) => {
    const rules = config.rules?.[name] ?? []
    const message = await runRules(rules, values()[name], values())
    setErrors(prev => ({ ...prev, [name]: message }))
    return !message
  }

  const validate = async () => {
    const names = Object.keys(config.rules ?? {})
    const results = await Promise.all(names.map(name => validateField(name)))
    return results.every(Boolean)
  }

  const reset = () => {
    setValuesSignal({ ...initialValues })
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

  const field = <T = string,>(name: string): FormFieldBinding<T> => ({
    value: values()[name] as T,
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
