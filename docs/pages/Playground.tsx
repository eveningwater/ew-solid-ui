import { For, Show, createSignal, createMemo, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import {
  Button,
  Checkbox,
  CodeBlock,
  ColorPicker,
  Icon,
  InputField,
  Select,
  StatusBadge,
  type SelectOption,
} from 'ew-solid-ui'
import type { Lang } from '../types'
import { useDocT } from '../demo-i18n'

interface Sample {
  id: string
  zh: string
  en: string
  code: string
  demo: () => JSX.Element
}

function ButtonsSample() {
  const t = useDocT()
  const [saved, setSaved] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" onClick={() => setSaved(true)}>
          <Icon name="check" size="sm" />
          {t('Save', '保存')}
        </Button>
        <Button onClick={() => setSaved(false)}>
          <Icon name="refresh" size="sm" />
          {t('Reset', '重置')}
        </Button>
        <Button variant="ghost">
          <Icon name="upload" size="sm" />
          {t('Upload', '上传')}
        </Button>
        <Button variant="danger">
          <Icon name="trash" size="sm" />
          {t('Delete', '删除')}
        </Button>
      </div>
      <Show when={saved()}>
        <StatusBadge label={t('Saved', '已保存')} tone="success" />
      </Show>
    </div>
  )
}

function FormSample() {
  const t = useDocT()
  const [title, setTitle] = createSignal('ew-solid-ui')
  const [visibility, setVisibility] = createSignal('public')
  const [agree, setAgree] = createSignal(true)
  const options = (): SelectOption[] => [
    { label: t('Public', '公开'), value: 'public' },
    { label: t('Signed-in only', '登录可见'), value: 'login' },
    { label: t('Specific people', '指定可见'), value: 'custom' },
  ]
  return (
    <div class="doc-col">
      <InputField
        label={t('Title', '标题')}
        value={title()}
        onInput={setTitle}
        hint={`${title().length} / 40`}
      />
      <Select value={visibility()} options={options()} onSelect={setVisibility} />
      <Checkbox
        checked={agree()}
        onChange={setAgree}
        label={t('I agree to the publishing terms', '同意发布协议')}
      />
      <div class="doc-row">
        <Button variant="primary" disabled={!agree()}>
          {t('Publish', '发布')}
        </Button>
      </div>
    </div>
  )
}

function ColorSample() {
  const t = useDocT()
  const [color, setColor] = createSignal('#2d8f73')
  return (
    <div class="doc-grid" style={{ '--ew-accent': color() }}>
      <ColorPicker
        label={t('Brand color', '品牌色')}
        value={color()}
        onChange={setColor}
        presets={['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4', '#1e2b3a']}
      />
      <div class="doc-col">
        <Button variant="primary">{t('Primary button follows the brand color', '主按钮跟随品牌色')}</Button>
        <StatusBadge
          label={t('Scoped --ew-accent override', '局部覆写 --ew-accent')}
          tone="primary"
        />
      </div>
    </div>
  )
}

const SAMPLES: Sample[] = [
  {
    id: 'buttons',
    zh: '按钮与图标',
    en: 'Buttons & icons',
    demo: () => <ButtonsSample />,
    code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary">
  <Icon name="check" size="sm" />
  Save
</Button>
<Button>
  <Icon name="refresh" size="sm" />
  Reset
</Button>`,
  },
  {
    id: 'form',
    zh: '表单',
    en: 'Form',
    demo: () => <FormSample />,
    code: `import { Button, Checkbox, InputField, Select } from 'ew-solid-ui'

const [title, setTitle] = createSignal('ew-solid-ui')
const [agree, setAgree] = createSignal(true)

<InputField label="Title" value={title()} onInput={setTitle} hint={title().length + ' / 40'} />
<Select value={visibility()} options={options} onSelect={setVisibility} />
<Checkbox checked={agree()} onChange={setAgree} label="I agree to the publishing terms" />
<Button variant="primary" disabled={!agree()}>Publish</Button>`,
  },
  {
    id: 'color',
    zh: '取色与局部主题',
    en: 'Color & local theme',
    demo: () => <ColorSample />,
    code: `// Override --ew-accent with an inline style; the subtree picks it up
<div style={{ '--ew-accent': color() }}>
  <ColorPicker value={color()} onChange={setColor} presets={presets} />
  <Button variant="primary">Primary button</Button>
</div>`,
  },
]

const EDITOR_URL = 'https://ew-code-editor.eveningwater.com'

export function Playground(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const [active, setActive] = createSignal(SAMPLES[0].id)

  const sample = createMemo(() => SAMPLES.find(item => item.id === active()) ?? SAMPLES[0])

  return (
    <div class="doc-page">
      <h1>Playground</h1>
      <p class="doc-lead">
        {t(
          '左侧选择示例，右侧直接交互；代码块即示例源码。需要自由改代码时，可在新窗口打开在线编辑器。',
          'Pick a sample and interact with it; the code block is the source. For free-form editing, open the online editor in a new window.',
        )}
      </p>

      <div class="doc-row">
        <For each={SAMPLES}>
          {item => (
            <Button
              size="sm"
              variant={active() === item.id ? 'primary' : 'default'}
              onClick={() => setActive(item.id)}
            >
              {item[props.lang]}
            </Button>
          )}
        </For>
      </div>

      <div class="doc-playground">
        <div class="doc-preview">
          <Dynamic component={sample().demo} />
        </div>
        <CodeBlock language="tsx" code={sample().code} />
      </div>

      <h2>{t('在线代码编辑器', 'Online code editor')}</h2>
      <p class="doc-note">
        {t(
          '需要自由改代码时，在新窗口打开基于 ew-code-editor 的在线编辑器，不再嵌入本页。',
          'For free-form editing, open the ew-code-editor online editor in a new window instead of embedding it here.',
        )}
      </p>
      <Button
        variant="primary"
        href={EDITOR_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="link" size="sm" />
        {t('在新窗口打开在线编辑器', 'Open online editor in new window')}
      </Button>
    </div>
  )
}
