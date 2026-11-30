import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import {
  Alert,
  Button,
  Checkbox,
  Icon,
  InputField,
  NumberInput,
  Select,
  Switch,
  TextareaField,
  cn,
  useLocale,
} from 'ew-solid-ui'

export type JsonSchemaType = 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean'

export interface JsonSchema {
  type?: JsonSchemaType
  title?: string
  description?: string
  default?: unknown
  enum?: Array<string | number>
  enumNames?: string[]
  properties?: Record<string, JsonSchema>
  items?: JsonSchema
  required?: string[]
  format?: 'email' | 'password' | 'textarea' | 'date' | string
  minLength?: number
  maxLength?: number
  pattern?: string
  minimum?: number
  maximum?: number
  minItems?: number
  maxItems?: number
}

export type JsonSchemaWidget =
  | 'text'
  | 'password'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'switch'
  | 'number'
  | 'date'

export interface JsonSchemaUiOptions {
  addable?: boolean
  removable?: boolean
  orderable?: boolean
}

export interface JsonSchemaUi {
  'ui:widget'?: JsonSchemaWidget
  'ui:placeholder'?: string
  'ui:help'?: string
  'ui:title'?: string
  'ui:options'?: JsonSchemaUiOptions
}

/** 嵌套 uiSchema：允许对象字段继续嵌套子字段配置 */
export interface JsonSchemaUiSchema {
  [key: string]: JsonSchemaUi | JsonSchemaUiSchema | undefined
}
export type JsonSchemaData = Record<string, unknown>

export interface JsonSchemaFormError {
  path: string
  label: string
  message: string
}

export interface JsonSchemaFormProps {
  schema: JsonSchema
  uiSchema?: JsonSchemaUiSchema
  /** 对象字段顺序，key 为对象路径（根对象用 ''），值为字段名数组 */
  uiOrder?: Record<string, string[]>
  /** 受控数据；配合 onChange 使用 */
  formData?: JsonSchemaData
  /** 非受控初始数据，会与 schema 默认值合并 */
  defaultFormData?: JsonSchemaData
  onChange?: (data: JsonSchemaData) => void
  onSubmit?: (data: JsonSchemaData) => void
  onError?: (errors: JsonSchemaFormError[]) => void
  onReset?: () => void
  /** 输入即校验，默认 false（首次提交后校验） */
  liveValidate?: boolean
  /** 顶部错误汇总，默认 true */
  showErrorList?: boolean
  /** 底部提交 / 重置，默认 true */
  showActions?: boolean
  submitText?: string
  resetText?: string
  disabled?: boolean
  /** 栅格列数，默认 2 */
  columns?: number
  class?: string
}

type Path = Array<string | number>

/** 路径转错误 key：tags.0、address.city */
const pathKey = (path: Path) => path.join('.')

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const humanize = (key: string) =>
  key
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, char => char.toUpperCase())

const clone = (value: unknown) => (Array.isArray(value) ? [...value] : { ...(value as object) })

const setAt = (source: unknown, path: Path, value: unknown): unknown => {
  if (!path.length) return value
  const [head, ...rest] = path
  const base =
    source === undefined || source === null
      ? typeof head === 'number'
        ? []
        : {}
      : clone(source)
  ;(base as Record<string | number, unknown>)[head] = setAt(
    (source as Record<string | number, unknown> | undefined)?.[head],
    rest,
    value,
  )
  return base
}

const getAt = (source: unknown, path: Path): unknown =>
  path.reduce<unknown>(
    (current, key) => (current as Record<string | number, unknown> | undefined)?.[key],
    source,
  )

/** 递归生成默认值：对象取 properties，数组取空数组，布尔 false，数字 null */
export const jsonSchemaDefaults = (schema: JsonSchema): unknown => {
  if (schema.default !== undefined) return schema.default
  switch (schema.type) {
    case 'object': {
      const result: JsonSchemaData = {}
      for (const [key, child] of Object.entries(schema.properties ?? {})) {
        result[key] = jsonSchemaDefaults(child)
      }
      return result
    }
    case 'array':
      return []
    case 'boolean':
      return false
    case 'number':
    case 'integer':
      return null
    default:
      return ''
  }
}

/** schema 驱动的表单：widgets 全部复用 ew-solid-ui 组件，支持对象嵌套与数组增删排序 */
export function JsonSchemaForm(props: JsonSchemaFormProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'schema',
    'uiSchema',
    'uiOrder',
    'formData',
    'defaultFormData',
    'onChange',
    'onSubmit',
    'onError',
    'onReset',
    'liveValidate',
    'showErrorList',
    'showActions',
    'submitText',
    'resetText',
    'disabled',
    'columns',
    'class',
  ])

  const initial = (): JsonSchemaData => {
    const defaults = jsonSchemaDefaults(local.schema)
    const base = isPlainObject(defaults) ? defaults : {}
    return local.defaultFormData ? { ...base, ...local.defaultFormData } : base
  }

  const [inner, setInner] = createSignal<JsonSchemaData>(initial())
  const [submitted, setSubmitted] = createSignal(false)

  const data = () => (local.formData ?? inner()) as JsonSchemaData
  const columns = () => local.columns ?? 2

  const update = (path: Path, value: unknown) => {
    const next = setAt(data(), path, value) as JsonSchemaData
    setInner(next)
    local.onChange?.(next)
  }

  const labelOf = (schema: JsonSchema, key: string | number) =>
    schema.title ?? humanize(String(key))

  const validate = (): JsonSchemaFormError[] => {
    const errors: JsonSchemaFormError[] = []

    const push = (path: Path, label: string, message: string) => {
      errors.push({ path: pathKey(path), label, message })
    }

    const isEmpty = (value: unknown) =>
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)

    const walk = (schema: JsonSchema, value: unknown, path: Path, label: string) => {
      const type = schema.type ?? (schema.properties ? 'object' : schema.enum ? 'string' : 'string')
      const pro = t.pro

      if (type === 'object') {
        const record = isPlainObject(value) ? value : {}
        for (const key of schema.required ?? []) {
          const child = schema.properties?.[key] ?? {}
          if (isEmpty(record[key])) {
            push([...path, key], labelOf(child, key), pro.jsonRequired(labelOf(child, key)))
          }
        }
        for (const [key, child] of Object.entries(schema.properties ?? {})) {
          walk(child, record[key], [...path, key], labelOf(child, key))
        }
        return
      }

      if (type === 'array') {
        if (value !== undefined && value !== null && !Array.isArray(value)) {
          push(path, label, pro.jsonType(label, 'array'))
          return
        }
        const list = Array.isArray(value) ? value : []
        if (schema.minItems !== undefined && list.length < schema.minItems) {
          push(path, label, pro.jsonItems(label, schema.minItems, schema.maxItems))
        }
        if (schema.maxItems !== undefined && list.length > schema.maxItems) {
          push(path, label, pro.jsonItems(label, schema.minItems, schema.maxItems))
        }
        const itemSchema = schema.items ?? { type: 'string' }
        list.forEach((item, index) => {
          walk(itemSchema, item, [...path, index], `${label} ${index + 1}`)
        })
        return
      }

      if (schema.enum && value !== undefined && value !== null && value !== '') {
        if (!schema.enum.some(item => item === value || String(item) === String(value))) {
          push(path, label, pro.jsonEnum(label))
        }
      }

      if (value === undefined || value === null || value === '') return

      if (type === 'number' || type === 'integer') {
        const next = typeof value === 'number' ? value : Number(value)
        if (Number.isNaN(next)) {
          push(path, label, pro.jsonType(label, type))
          return
        }
        if (type === 'integer' && !Number.isInteger(next)) {
          push(path, label, pro.jsonType(label, 'integer'))
        }
        if (schema.minimum !== undefined && next < schema.minimum) {
          push(path, label, pro.jsonRange(label, schema.minimum, schema.maximum))
        }
        if (schema.maximum !== undefined && next > schema.maximum) {
          push(path, label, pro.jsonRange(label, schema.minimum, schema.maximum))
        }
        return
      }

      if (type === 'boolean') {
        if (typeof value !== 'boolean') push(path, label, pro.jsonType(label, 'boolean'))
        return
      }

      if (typeof value !== 'string') {
        push(path, label, pro.jsonType(label, 'string'))
        return
      }

      if (schema.minLength !== undefined && value.length < schema.minLength) {
        push(path, label, pro.jsonLength(label, schema.minLength, schema.maxLength))
      }
      if (schema.maxLength !== undefined && value.length > schema.maxLength) {
        push(path, label, pro.jsonLength(label, schema.minLength, schema.maxLength))
      }
      if (schema.pattern) {
        try {
          if (!new RegExp(schema.pattern).test(value)) push(path, label, pro.jsonPattern(label))
        } catch {
          /* 忽略非法正则，避免 schema 写错时阻塞表单 */
        }
      }
      if (schema.format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        push(path, label, pro.jsonEmail(label))
      }
    }

    walk(local.schema, data(), [], local.schema.title ?? '')
    return errors
  }

  const errors = createMemo(() => (local.liveValidate || submitted() ? validate() : []))
  const errorMap = createMemo(() => {
    const map = new Map<string, string>()
    for (const error of errors()) {
      if (!map.has(error.path)) map.set(error.path, error.message)
    }
    return map
  })
  const errorOf = (path: Path) => errorMap().get(pathKey(path))

  const submit = () => {
    setSubmitted(true)
    const list = validate()
    if (list.length) {
      local.onError?.(list)
      return
    }
    local.onSubmit?.(data())
  }

  const reset = () => {
    const next = initial()
    setInner(next)
    setSubmitted(false)
    local.onChange?.(next)
    local.onReset?.()
  }

  const orderedKeys = (schema: JsonSchema, path: Path): string[] => {
    const keys = Object.keys(schema.properties ?? {})
    const order = local.uiOrder?.[pathKey(path)] ?? []
    return [...order.filter(key => keys.includes(key)), ...keys.filter(key => !order.includes(key))]
  }

  const asUi = (value: JsonSchemaUi | JsonSchemaUiSchema | undefined): JsonSchemaUi | undefined =>
    value && !Array.isArray(value) ? (value as JsonSchemaUi) : undefined

  const inferWidget = (schema: JsonSchema): JsonSchemaWidget => {
    if (schema.enum) return 'select'
    if (schema.type === 'boolean') return 'checkbox'
    if (schema.type === 'number' || schema.type === 'integer') return 'number'
    if (schema.format === 'textarea') return 'textarea'
    if (schema.format === 'password') return 'password'
    if (schema.format === 'date') return 'date'
    return 'text'
  }

  const enumOptions = (schema: JsonSchema) =>
    (schema.enum ?? []).map((item, index) => ({
      value: String(item),
      label: schema.enumNames?.[index] ?? String(item),
    }))

  const coerceEnum = (schema: JsonSchema, raw: string) =>
    schema.enum?.find(item => String(item) === raw) ?? raw

  const fieldHint = (schema: JsonSchema, ui?: JsonSchemaUi) =>
    ui?.['ui:help'] ?? schema.description

  const renderFieldLabel = (label: string, required: boolean) => (
    <label class="ew-json-form__label">
      {label}
      <Show when={required}>
        <span class="ew-json-form__required">*</span>
      </Show>
    </label>
  )

  const renderScalar = (
    schema: JsonSchema,
    key: string | number,
    path: Path,
    required: boolean,
    ui?: JsonSchemaUi,
  ) => {
    const label = ui?.['ui:title'] ?? labelOf(schema, key)
    const hint = fieldHint(schema, ui)
    const error = () => errorOf(path)
    const value = () => getAt(data(), path)
    const widget = ui?.['ui:widget'] ?? inferWidget(schema)
    const placeholder = ui?.['ui:placeholder']

    if (widget === 'checkbox') {
      return (
        <div class="ew-json-form__field">
          <Checkbox
            checked={!!value()}
            label={
              <>
                {label}
                <Show when={required}>
                  <span class="ew-json-form__required">*</span>
                </Show>
              </>
            }
            disabled={local.disabled}
            onChange={checked => update(path, checked)}
          />
          <Show when={error()}>
            <p class="ew-json-form__error">{error()}</p>
          </Show>
          <Show when={!error() && hint}>
            <p class="ew-json-form__hint">{hint}</p>
          </Show>
        </div>
      )
    }

    if (widget === 'switch') {
      return (
        <div class="ew-json-form__field">
          {renderFieldLabel(label, required)}
          <Switch
            checked={!!value()}
            disabled={local.disabled}
            onChange={checked => update(path, checked)}
          />
          <Show when={error()}>
            <p class="ew-json-form__error">{error()}</p>
          </Show>
          <Show when={!error() && hint}>
            <p class="ew-json-form__hint">{hint}</p>
          </Show>
        </div>
      )
    }

    if (widget === 'select') {
      return (
        <div class="ew-json-form__field">
          {renderFieldLabel(label, required)}
          <Select
            value={String(value() ?? '')}
            options={enumOptions(schema)}
            placeholder={placeholder}
            disabled={local.disabled}
            onSelect={next => update(path, coerceEnum(schema, next))}
          />
          <Show when={error()}>
            <p class="ew-json-form__error">{error()}</p>
          </Show>
          <Show when={!error() && hint}>
            <p class="ew-json-form__hint">{hint}</p>
          </Show>
        </div>
      )
    }

    if (widget === 'number') {
      const numeric = () => {
        const current = value()
        if (typeof current === 'number') return current
        if (current === '' || current === undefined || current === null) return null
        const parsed = Number(current)
        return Number.isNaN(parsed) ? null : parsed
      }
      return (
        <div class="ew-json-form__field">
          {renderFieldLabel(label, required)}
          <NumberInput
            value={numeric()}
            min={schema.minimum}
            max={schema.maximum}
            step={schema.type === 'integer' ? 1 : undefined}
            placeholder={placeholder}
            disabled={local.disabled}
            onChange={next => update(path, next)}
          />
          <Show when={error()}>
            <p class="ew-json-form__error">{error()}</p>
          </Show>
          <Show when={!error() && hint}>
            <p class="ew-json-form__hint">{hint}</p>
          </Show>
        </div>
      )
    }

    const labelText = required ? `${label} *` : label

    if (widget === 'textarea') {
      return (
        <TextareaField
          label={labelText}
          hint={hint}
          error={error()}
          value={String(value() ?? '')}
          placeholder={placeholder}
          disabled={local.disabled}
          onInput={next => update(path, next)}
        />
      )
    }

    return (
      <InputField
        label={labelText}
        hint={hint}
        error={error()}
        type={widget === 'password' ? 'password' : widget === 'date' ? 'date' : schema.format === 'email' ? 'email' : 'text'}
        value={String(value() ?? '')}
        placeholder={placeholder}
        disabled={local.disabled}
        onInput={next => update(path, next)}
      />
    )
  }

  const addItem = (schema: JsonSchema, path: Path) => {
    const list = Array.isArray(getAt(data(), path)) ? [...(getAt(data(), path) as unknown[])] : []
    list.push(jsonSchemaDefaults(schema.items ?? { type: 'string' }))
    update(path, list)
  }

  const removeItem = (path: Path, index: number) => {
    const list = [...((getAt(data(), path) as unknown[] | undefined) ?? [])]
    list.splice(index, 1)
    update(path, list)
  }

  const moveItem = (path: Path, from: number, to: number) => {
    const list = [...((getAt(data(), path) as unknown[] | undefined) ?? [])]
    const [item] = list.splice(from, 1)
    list.splice(to, 0, item)
    update(path, list)
  }

  const renderArray = (
    schema: JsonSchema,
    key: string | number,
    path: Path,
    required: boolean,
    ui: JsonSchemaUi | undefined,
    depth: number,
  ) => {
    const options = ui?.['ui:options'] ?? {}
    const addable = options.addable !== false
    const removable = options.removable !== false
    const orderable = options.orderable !== false
    const list = () => (getAt(data(), path) as unknown[] | undefined) ?? []
    const itemSchema = schema.items ?? { type: 'string' }
    const label = ui?.['ui:title'] ?? labelOf(schema, key)

    return (
      <div class="ew-json-form__array">
        <div class="ew-json-form__array-head">
          <span class="ew-json-form__array-title">
            {label}
            <Show when={required}>
              <span class="ew-json-form__required">*</span>
            </Show>
          </span>
          <Show when={addable}>
            <Button size="sm" disabled={local.disabled} onClick={() => addItem(schema, path)}>
              <Icon name="plus" size="sm" />
              {t.pro.jsonAdd}
            </Button>
          </Show>
        </div>

        <Show
          when={list().length}
          fallback={<p class="ew-json-form__empty">{t.pro.jsonEmpty}</p>}
        >
          <For each={list()}>
            {(_, index) => (
              <div class="ew-json-form__array-item">
                <div class="ew-json-form__array-item-actions">
                  <Show when={orderable}>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t.pro.jsonMoveUp}
                      disabled={local.disabled || index() === 0}
                      onClick={() => moveItem(path, index(), index() - 1)}
                    >
                      <Icon name="arrow-up" size="sm" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t.pro.jsonMoveDown}
                      disabled={local.disabled || index() === list().length - 1}
                      onClick={() => moveItem(path, index(), index() + 1)}
                    >
                      <Icon name="arrow-down" size="sm" />
                    </Button>
                  </Show>
                  <Show when={removable}>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t.pro.jsonRemove}
                      disabled={local.disabled}
                      onClick={() => removeItem(path, index())}
                    >
                      <Icon name="trash" size="sm" />
                    </Button>
                  </Show>
                </div>
                {renderNode(itemSchema, index(), [...path, index()], false, undefined, depth + 1)}
              </div>
            )}
          </For>
        </Show>

        <Show when={errorOf(path)}>
          <p class="ew-json-form__error">{errorOf(path)}</p>
        </Show>
      </div>
    )
  }

  const renderObject = (
    schema: JsonSchema,
    path: Path,
    ui: JsonSchemaUiSchema | undefined,
    depth: number,
    root: boolean,
  ) => {
    const required = schema.required ?? []
    const keys = orderedKeys(schema, path)

    const body = (
      <div
        class="ew-json-form__grid"
        style={{ '--ew-json-form-columns': String(columns()) }}
      >
        <For each={keys}>
          {key => {
            const child = schema.properties![key]!
            const childUi = ui?.[key]
            const isWide = child.type === 'object' || child.type === 'array'
            return (
              <div class="ew-json-form__cell" classList={{ 'ew-json-form__cell--full': isWide }}>
                {renderNode(child, key, [...path, key], required.includes(key), childUi, depth + 1)}
              </div>
            )
          }}
        </For>
      </div>
    )

    if (root) return body

    return (
      <fieldset class="ew-json-form__object">
        <Show when={schema.title}>
          <legend class="ew-json-form__legend">{schema.title}</legend>
        </Show>
        <Show when={schema.description}>
          <p class="ew-json-form__hint ew-json-form__object-desc">{schema.description}</p>
        </Show>
        {body}
      </fieldset>
    )
  }

  const renderNode = (
    schema: JsonSchema,
    key: string | number,
    path: Path,
    required: boolean,
    ui: JsonSchemaUi | JsonSchemaUiSchema | undefined,
    depth: number,
  ): JSX.Element => {
    if (schema.type === 'object' || (!schema.type && schema.properties)) {
      return renderObject(schema, path, ui as JsonSchemaUiSchema | undefined, depth, false)
    }
    if (schema.type === 'array') {
      return renderArray(schema, key, path, required, asUi(ui), depth)
    }
    return renderScalar(schema, key, path, required, asUi(ui))
  }

  return (
    <form
      class={cn('ew-json-form', local.class)}
      onSubmit={event => {
        event.preventDefault()
        submit()
      }}
    >
      <Show when={local.showErrorList !== false && errors().length > 0}>
        <Alert
          type="error"
          message={t.pro.jsonErrors(errors().length)}
          description={
            <ul class="ew-json-form__error-list">
              <For each={errors()}>{error => <li>{error.message}</li>}</For>
            </ul>
          }
        />
      </Show>

      {local.schema.type === 'object' || local.schema.properties
        ? renderObject(local.schema, [], local.uiSchema, 0, true)
        : renderNode(local.schema, 'value', [], false, undefined, 0)}
      <Show when={local.showActions !== false}>
        <div class="ew-json-form__actions">
          <Button type="submit" variant="primary" disabled={local.disabled}>
            {local.submitText ?? t.pro.submit}
          </Button>
          <Button onClick={reset} disabled={local.disabled}>
            {local.resetText ?? t.pro.reset}
          </Button>
        </div>
      </Show>
    </form>
  )
}
