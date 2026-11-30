import { Show, splitProps, type JSX } from 'solid-js'
import { cn } from 'ew-solid-ui'
import {
  JsonSchemaForm,
  ProCard,
  type JsonSchema,
  type JsonSchemaData,
  type JsonSchemaFormError,
  type JsonSchemaUiSchema,
} from 'ew-solid-pro'
import { PageContainer } from './PageContainer'

export interface SchemaFormPageProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  schema: JsonSchema
  uiSchema?: JsonSchemaUiSchema
  /** 对象字段顺序，key 为对象路径（根对象用 ''） */
  uiOrder?: Record<string, string[]>
  defaultFormData?: JsonSchemaData
  /** 栅格列数，默认 2 */
  columns?: number
  liveValidate?: boolean
  submitText?: string
  resetText?: string
  loading?: boolean
  onSubmit?: (data: JsonSchemaData) => void
  onChange?: (data: JsonSchemaData) => void
  onError?: (errors: JsonSchemaFormError[]) => void
  class?: string
  /** 表单下方的补充内容，例如实时数据预览 */
  children?: JSX.Element
}

/** Schema 表单页：由 JSON Schema 驱动字段与校验，表单能力复用 ew-solid-pro */
export function SchemaFormPage(props: SchemaFormPageProps) {
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'schema',
    'uiSchema',
    'uiOrder',
    'defaultFormData',
    'columns',
    'liveValidate',
    'submitText',
    'resetText',
    'loading',
    'onSubmit',
    'onChange',
    'onError',
    'class',
    'children',
  ])

  return (
    <PageContainer
      title={local.title}
      subtitle={local.subtitle}
      extra={local.extra}
      loading={local.loading}
      class={cn('ew-admin-schema', local.class)}
    >
      <ProCard class="ew-admin-schema__card">
        <JsonSchemaForm
          schema={local.schema}
          uiSchema={local.uiSchema}
          uiOrder={local.uiOrder}
          defaultFormData={local.defaultFormData}
          columns={local.columns}
          liveValidate={local.liveValidate}
          submitText={local.submitText}
          resetText={local.resetText}
          onSubmit={local.onSubmit}
          onChange={local.onChange}
          onError={local.onError}
        />
      </ProCard>

      <Show when={local.children}>
        <div class="ew-admin-schema__extra">{local.children}</div>
      </Show>
    </PageContainer>
  )
}
