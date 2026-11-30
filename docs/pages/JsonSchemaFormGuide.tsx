import { CodeBlock, toast } from 'ew-solid-ui'
import { JsonSchemaForm, type JsonSchema } from 'ew-solid-pro'
import type { Lang } from '../types'

const BASIC_CODE = `import { JsonSchemaForm } from 'ew-solid-pro'

const schema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name: { type: 'string', title: 'Name' },
    email: { type: 'string', title: 'Email', format: 'email' },
    role: {
      type: 'string',
      title: 'Role',
      enum: ['developer', 'designer'],
      enumNames: ['Developer', 'Designer'],
    },
    subscribe: { type: 'boolean', title: 'Newsletter', default: true },
    bio: { type: 'string', title: 'Bio', format: 'textarea' },
  },
}

<JsonSchemaForm schema={schema} onSubmit={data => save(data)} />`

const OBJECT_CODE = `const schema = {
  type: 'object',
  properties: {
    address: {
      type: 'object',
      title: 'Address',
      required: ['city'],
      properties: {
        city: { type: 'string', title: 'City' },
        zip: { type: 'string', title: 'ZIP', pattern: '^\\\\d{5,6}$' },
      },
    },
    tags: { type: 'array', title: 'Tags', items: { type: 'string' }, minItems: 1 },
  },
}

<JsonSchemaForm
  schema={schema}
  uiOrder={{ '': ['tags', 'address'] }}
  onSubmit={data => save(data)}
/>`

const VALIDATE_CODE = `// 校验规则直接写在 schema 里，错误汇总与字段错误自动渲染
const schema = {
  type: 'object',
  required: ['email'],
  properties: {
    email: { type: 'string', title: 'Email', format: 'email' },
    age: { type: 'integer', title: 'Age', minimum: 18, maximum: 120 },
  },
}

<JsonSchemaForm
  schema={schema}
  liveValidate={false}   // 首次提交后校验；设为 true 则输入即校验
  onError={errors => console.log(errors)}
/>`

const UI_CODE = `const uiSchema = {
  name: { 'ui:title': 'Full name', 'ui:placeholder': 'Ada Lovelace' },
  bio: { 'ui:widget': 'textarea', 'ui:help': 'Markdown is supported.' },
  role: { 'ui:widget': 'select' },
  subscribe: { 'ui:widget': 'switch' },
}

<JsonSchemaForm schema={schema} uiSchema={uiSchema} uiOrder={{ '': ['name', 'role', 'bio'] }} />`

const PROPS = [
  { name: 'schema', type: 'JsonSchema', desc: { zh: 'JSON Schema 数据模型', en: 'JSON Schema model' } },
  { name: 'uiSchema', type: 'JsonSchemaUiSchema', desc: { zh: '按字段覆盖标题 / 占位 / 控件 / 帮助', en: 'Per-field title, placeholder, widget and help' } },
  { name: 'uiOrder', type: 'Record<string, string[]>', desc: { zh: '对象字段顺序，key 为对象路径（根对象为空字符串）', en: 'Field order per object path (empty string for root)' } },
  { name: 'defaultFormData / formData', type: 'Record<string, unknown>', desc: { zh: '非受控初始值 / 受控数据', en: 'Uncontrolled initial data / controlled data' } },
  { name: 'onChange / onSubmit / onError / onReset', type: 'Function', desc: { zh: '数据、提交、校验失败与重置回调', en: 'Data, submit, error and reset callbacks' } },
  { name: 'liveValidate', type: 'boolean', default: 'false', desc: { zh: '输入即校验；默认首次提交后校验', en: 'Validate on input; defaults to validating after the first submit' } },
  { name: 'showErrorList / showActions', type: 'boolean', default: 'true', desc: { zh: '顶部错误汇总 / 底部操作区', en: 'Top error summary / footer actions' } },
  { name: 'columns', type: 'number', default: '2', desc: { zh: '栅格列数，对象与数组自动占满整行', en: 'Grid columns; objects and arrays span the full row' } },
  { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用全部控件与操作', en: 'Disable every control and action' } },
]

export function JsonSchemaFormGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  const basicSchema = (): JsonSchema => ({
    type: 'object',
    required: ['name', 'email'],
    properties: {
      name: { type: 'string', title: t('姓名', 'Name') },
      email: { type: 'string', title: t('邮箱', 'Email'), format: 'email' },
      role: {
        type: 'string',
        title: t('角色', 'Role'),
        enum: ['developer', 'designer'],
        enumNames: [t('开发者', 'Developer'), t('设计师', 'Designer')],
      },
      subscribe: { type: 'boolean', title: t('订阅通知', 'Newsletter'), default: true },
      bio: { type: 'string', title: t('简介', 'Bio'), format: 'textarea' },
    },
  })

  const objectSchema = (): JsonSchema => ({
    type: 'object',
    properties: {
      address: {
        type: 'object',
        title: t('地址', 'Address'),
        required: ['city'],
        properties: {
          city: { type: 'string', title: t('城市', 'City') },
          zip: { type: 'string', title: t('邮编', 'ZIP'), pattern: '^\\d{5,6}$' },
        },
      },
      tags: {
        type: 'array',
        title: t('标签', 'Tags'),
        items: { type: 'string' },
        minItems: 1,
      },
    },
  })

  const validateSchema = (): JsonSchema => ({
    type: 'object',
    required: ['email'],
    properties: {
      email: { type: 'string', title: t('邮箱', 'Email'), format: 'email' },
      age: { type: 'integer', title: t('年龄', 'Age'), minimum: 18, maximum: 120 },
    },
  })

  const uiSchema = {
    name: { 'ui:title': t('全名', 'Full name'), 'ui:placeholder': 'Ada Lovelace' },
    bio: { 'ui:help': t('支持 Markdown。', 'Markdown is supported.') },
    subscribe: { 'ui:widget': 'switch' as const },
  }

  return (
    <div class="doc-page">
      <h1>JSON Schema Form</h1>
      <p class="doc-lead">
        {t(
          'JsonSchemaForm 把 JSON Schema 直接渲染成 ew-solid-ui 表单：控件是库内真实的 InputField / TextareaField / NumberInput / Select / Checkbox / Switch，模板复用 Button 与 Alert，不依赖 rjsf 或 React 运行时。',
          'JsonSchemaForm renders a JSON Schema into a real ew-solid-ui form: widgets are the library InputField / TextareaField / NumberInput / Select / Checkbox / Switch, templates reuse Button and Alert, with no rjsf or React runtime.',
        )}
      </p>

      <div class="doc-note">
        {t(
          '支持范围：标量与 enum、嵌套 object、array（新增 / 删除 / 排序）、required、minLength / maxLength / pattern、minimum / maximum、minItems / maxItems、email / date / textarea 格式，以及 uiSchema / uiOrder 覆盖。',
          'Supported: scalars and enum, nested object, array (add / remove / move), required, minLength / maxLength / pattern, minimum / maximum, minItems / maxItems, email / date / textarea formats, plus uiSchema / uiOrder overrides.',
        )}
      </div>

      <h2>01 {t('基础用法', 'Basic usage')}</h2>
      <p class="doc-lead">
        {t(
          '标量、枚举、文本域与布尔开关都直接落到库内组件；提交后 onError / onSubmit 按校验结果二选一触发。',
          'Scalars, enums, textareas and booleans map to library components; after submit either onError or onSubmit fires depending on validation.',
        )}
      </p>
      <div class="doc-preview">
        <div class="doc-preview__label">{t('预览', 'Preview')}</div>
        <JsonSchemaForm
          schema={basicSchema()}
          uiSchema={uiSchema}
          onSubmit={data => toast.success(JSON.stringify(data))}
        />
      </div>
      <CodeBlock language="tsx" code={BASIC_CODE} />

      <h2>02 {t('对象与数组', 'Objects and arrays')}</h2>
      <p class="doc-lead">
        {t(
          '嵌套对象渲染为 fieldset，数组项以虚线卡片分组，并自带新增 / 删除 / 上移下移按钮；uiOrder 可调整字段顺序。',
          'Nested objects render as fieldsets, array items group into dashed cards with add / remove / move buttons, and uiOrder reorders fields.',
        )}
      </p>
      <div class="doc-preview">
        <div class="doc-preview__label">{t('预览', 'Preview')}</div>
        <JsonSchemaForm
          schema={objectSchema()}
          uiOrder={{ '': ['tags', 'address'] }}
          defaultFormData={{ tags: ['design-system'], address: { city: 'Shanghai', zip: '200000' } }}
          onSubmit={data => toast.success(JSON.stringify(data))}
        />
      </div>
      <CodeBlock language="tsx" code={OBJECT_CODE} />

      <h2>03 {t('校验', 'Validation')}</h2>
      <p class="doc-lead">
        {t(
          '必填、长度、范围、正则与邮箱规则直接写在 schema 中；首次提交后出现错误汇总与字段级提示，liveValidate 可切换为输入即校验。',
          'Required, length, range, pattern and email rules live in the schema; after the first submit an error summary and field messages appear, and liveValidate switches to validating on input.',
        )}
      </p>
      <div class="doc-preview">
        <div class="doc-preview__label">{t('预览', 'Preview')}</div>
        <JsonSchemaForm
          schema={validateSchema()}
          onError={() => toast.error(t('请先修正表单错误', 'Please fix the form errors first'))}
          onSubmit={data => toast.success(JSON.stringify(data))}
        />
      </div>
      <CodeBlock language="tsx" code={VALIDATE_CODE} />

      <h2>04 {t('uiSchema 覆盖', 'uiSchema overrides')}</h2>
      <p class="doc-lead">
        {t(
          '不改 schema，只通过 uiSchema 覆盖标题、占位、控件类型与帮助文案；留空时会自动按 schema 推断控件。',
          'Override titles, placeholders, widget types and help text through uiSchema without touching the schema; empty entries fall back to inference.',
        )}
      </p>
      <div class="doc-preview">
        <div class="doc-preview__label">{t('预览', 'Preview')}</div>
        <JsonSchemaForm
          schema={basicSchema()}
          uiSchema={uiSchema}
          uiOrder={{ '': ['name', 'role', 'subscribe', 'bio', 'email'] }}
          defaultFormData={{ name: 'Ada', role: 'developer', subscribe: true }}
        />
      </div>
      <CodeBlock language="tsx" code={UI_CODE} />

      <h2>05 API</h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('属性', 'Prop')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {PROPS.map(prop => (
              <tr>
                <td>
                  <code>{prop.name}</code>
                </td>
                <td class="doc-type">{prop.type}</td>
                <td>{prop.desc[props.lang]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="doc-note">
        {t(
          '所有控件与容器样式只引用 --ew-* 令牌，切换右上角主题时表单会同步换肤；复杂场景仍可退回 ProForm 手写字段。',
          'Every control and container references --ew-* tokens, so switching the theme re-skins the form; for bespoke layouts you can still drop back to ProForm.',
        )}
      </div>
    </div>
  )
}
