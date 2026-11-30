import { createSignal } from 'solid-js'
import { StatusBadge } from 'ew-solid-ui'
import { ProCard, type JsonSchema, type JsonSchemaUiSchema } from 'ew-solid-pro'
import { SchemaFormPage } from '@/admin'

/** 系统设置：JSON Schema 驱动字段与校验，加字段只改 schema */
export default function Settings() {
  const [saved, setSaved] = createSignal(false)

  const schema: JsonSchema = {
    type: 'object',
    required: ['siteName'],
    properties: {
      siteName: { type: 'string', title: '站点名称', minLength: 2, maxLength: 30 },
      description: { type: 'string', title: '站点描述' },
      contactEmail: { type: 'string', title: '联系邮箱', format: 'email' },
      theme: {
        type: 'string',
        title: '主题模式',
        enum: ['light', 'dark', 'system'],
        enumNames: ['浅色', '深色', '跟随系统'],
        default: 'system',
      },
      notifications: { type: 'boolean', title: '开启站内通知', default: true },
    },
  }

  const uiSchema: JsonSchemaUiSchema = {
    description: { 'ui:widget': 'textarea' },
    theme: { 'ui:widget': 'select' },
    notifications: { 'ui:widget': 'switch' },
  }

  return (
    <SchemaFormPage
      title="系统设置"
      subtitle="提交逻辑在 src/pages/Settings.tsx，接后端时替换 onSubmit"
      schema={schema}
      uiSchema={uiSchema}
      defaultFormData={{
        siteName: 'EW Admin',
        description: '基于 ew-solid-ui 的后台管理系统',
        contactEmail: 'admin@example.com',
        theme: 'system',
        notifications: true,
      }}
      liveValidate
      onSubmit={() => setSaved(true)}
    >
      <ProCard title="保存状态" padding="sm">
        <StatusBadge
          label={saved() ? '已保存（本地演示）' : '修改后点击提交'}
          tone={saved() ? 'success' : 'muted'}
        />
      </ProCard>
    </SchemaFormPage>
  )
}
