import { For, Show, createMemo, createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import {
  Button,
  Checkbox,
  ChipGroup,
  ColorPicker,
  ConfirmHost,
  DatePicker,
  DateTimePicker,
  EWImage,
  InputField,
  Modal,
  Pagination,
  PcMobData,
  PasswordField,
  Select,
  StatusBadge,
  TextareaField,
  ThemeProvider,
  TimePicker,
  Toasts,
  confirmDialog,
  setCssVar,
  toast,
  useTheme,
  type BadgeTone,
  type PcMobDataColumn,
  type ChipOption,
  type SelectOption,
} from 'ew-solid-ui'
import { useSelect } from 'ew-solid-ui/headless'
import 'ew-solid-ui/styles.css'
import './demo.css'

/* ------------------------------------------------------------------ *
 * 主题切换
 * ------------------------------------------------------------------ */

function ThemeSwitcher() {
  const { themeId, themes, setTheme } = useTheme()
  const accentOf = (id: string) =>
    themes.find(theme => theme.id === id)?.vars['--ew-accent'] ?? 'transparent'

  return (
    <div class="demo-themes">
      <For each={themes}>
        {theme => (
          <button
            type="button"
            class="demo-theme"
            aria-pressed={themeId() === theme.id}
            onClick={() => setTheme(theme.id)}
          >
            <i style={{ background: accentOf(theme.id) }} />
            {theme.name}
          </button>
        )}
      </For>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 按钮
 * ------------------------------------------------------------------ */

function ButtonSection() {
  return (
    <section class="demo-section">
      <h2>
        Button <span>variant / size / href</span>
      </h2>
      <p class="demo-note">有 href 时渲染为 &lt;a&gt;，路由能力交给使用方。</p>
      <div class="demo-row">
        <Button>默认</Button>
        <Button variant="primary">主要</Button>
        <Button variant="danger">危险</Button>
        <Button variant="ghost">幽灵</Button>
        <Button variant="link">链接</Button>
        <Button disabled>禁用</Button>
      </div>
      <div class="demo-row">
        <Button size="sm" variant="primary">
          小号
        </Button>
        <Button variant="primary">中号</Button>
        <Button size="lg" variant="primary">
          大号
        </Button>
        <Button href="https://www.eveningwater.com" target="_blank" variant="ghost">
          外链按钮
        </Button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 表单
 * ------------------------------------------------------------------ */

function FieldSection() {
  const [title, setTitle] = createSignal('')
  const [password, setPassword] = createSignal('')
  const [summary, setSummary] = createSignal('')

  return (
    <section class="demo-section">
      <h2>
        Field <span>InputField / PasswordField / TextareaField</span>
      </h2>
      <div class="demo-grid">
        <InputField
          label="标题"
          placeholder="请输入标题"
          value={title()}
          onInput={value => setTitle(value)}
          hint={`已输入 ${title().length} 个字`}
        />
        <InputField
          label="带错误的输入"
          placeholder="必填项"
          error="该字段不能为空"
          value=""
        />
        <InputField
          label="带前缀后缀"
          placeholder="搜索关键词"
          size="sm"
          prefix="🔍"
          suffix="条"
        />
        <PasswordField
          label="密码"
          placeholder="至少 8 位"
          value={password()}
          onInput={value => setPassword(value)}
          showStrength
        />
      </div>
      <div class="demo-stack" style={{ 'margin-top': '14px' }}>
        <TextareaField
          label="摘要"
          placeholder="自动增高的多行输入"
          value={summary()}
          onInput={value => setSummary(value)}
          maxLength={120}
          hint="支持自动增高"
        />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 选择类控件
 * ------------------------------------------------------------------ */

const CHIP_OPTIONS: ChipOption[] = [
  { value: 'all', label: '全部', count: 42 },
  { value: 'poem', label: '诗词', count: 18 },
  { value: 'essay', label: '散文', count: 15 },
  { value: 'story', label: '故事', count: 9 },
  { value: 'draft', label: '草稿', count: 0, disabled: true },
]

const SELECT_OPTIONS: SelectOption[] = [
  { label: '公开', value: 'public' },
  { label: '登录可见', value: 'login' },
  { label: '指定可见', value: 'custom' },
  { label: '归档（不可选）', value: 'archived', disabled: true },
]

function ChoiceSection() {
  const [chip, setChip] = createSignal('all')
  const [selectValue, setSelectValue] = createSignal('public')
  const [checked, setChecked] = createSignal(true)
  const [indeterminate] = createSignal(true)
  const [date, setDate] = createSignal('')
  const [time, setTime] = createSignal('')
  const [dateTime, setDateTime] = createSignal('')

  const tone = createMemo<BadgeTone>(() =>
    chip() === 'all' ? 'muted' : chip() === 'poem' ? 'success' : 'primary',
  )

  return (
    <section class="demo-section">
      <h2>
        Checkbox / ChipGroup / StatusBadge / Select
      </h2>
      <div class="demo-row">
        <Checkbox checked={checked()} onChange={setChecked} label="已选中" />
        <Checkbox checked={false} onChange={() => {}} label="未选中" />
        <Checkbox
          checked={false}
          indeterminate={indeterminate()}
          onChange={() => {}}
          label="半选态"
        />
        <Checkbox checked={false} disabled onChange={() => {}} label="禁用" />
      </div>

      <div class="demo-row">
        <ChipGroup options={CHIP_OPTIONS} value={chip()} onChange={setChip} />
        <StatusBadge label={`当前：${chip()}`} tone={tone()} />
        <StatusBadge label="警告" tone="warning" />
        <StatusBadge label="危险" tone="danger" />
      </div>

      <div class="demo-grid">
        <Select
          value={selectValue()}
          options={SELECT_OPTIONS}
          onSelect={setSelectValue}
          placeholder="请选择可见范围"
        />
        <Select value="" options={SELECT_OPTIONS} onSelect={() => {}} disabled />
        <Select value="public" options={SELECT_OPTIONS} onSelect={() => {}} size="sm" />
      </div>

      <h2 style={{ 'margin-top': '20px' }}>
        DatePicker / TimePicker / DateTimePicker
      </h2>
      <div class="demo-grid">
        <DatePicker value={date()} onSelect={setDate} clearable />
        <TimePicker value={time()} onSelect={setTime} />
        <DateTimePicker value={dateTime()} onSelect={setDateTime} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 表格 + 分页
 * ------------------------------------------------------------------ */

interface ArticleRow {
  id: string
  title: string
  status: string
  tone: BadgeTone
  updated: string
}

const ALL_ROWS: ArticleRow[] = Array.from({ length: 23 }, (_, index) => ({
  id: `row-${index + 1}`,
  title: `示例作品 ${index + 1}`,
  status: index % 3 === 0 ? '公开' : index % 3 === 1 ? '草稿' : '指定可见',
  tone: index % 3 === 0 ? 'success' : index % 3 === 1 ? 'muted' : 'primary',
  updated: `2026-11-${String((index % 28) + 1).padStart(2, '0')}`,
}))

function TableSection() {
  const [page, setPage] = createSignal(1)
  const [selected, setSelected] = createSignal<string[]>([])
  const pageSize = 5

  const pageRows = createMemo(() =>
    ALL_ROWS.slice((page() - 1) * pageSize, page() * pageSize),
  )

  const selectableIds = () => pageRows().map(row => row.id)
  const allChecked = () =>
    selectableIds().length > 0 && selectableIds().every(id => selected().includes(id))
  const someChecked = () => selectableIds().some(id => selected().includes(id))

  const columns: PcMobDataColumn<ArticleRow>[] = [
    { key: 'title', title: '标题', field: 'title' },
    {
      key: 'status',
      title: '状态',
      render: row => <StatusBadge label={row.status} tone={row.tone} />,
    },
    { key: 'updated', title: '更新时间', field: 'updated', hideOnMobile: true },
    {
      key: 'action',
      title: '操作',
      align: 'right',
      render: row => (
        <Button size="sm" variant="link" onClick={() => toast.info(`编辑：${row.title}`)}>
          编辑
        </Button>
      ),
    },
  ]

  return (
    <section class="demo-section">
      <h2>
        PcMobData / Pagination <span>PC 表格 + 移动端卡片</span>
      </h2>
      <p class="demo-note">
        移动端会渲染卡片：hideOnMobile 的列隐藏，actionKey 列单独放到卡片底部。
      </p>
      <div class="demo-table-actions">
        <span class="demo-note" style={{ margin: 0 }}>
          已选 {selected().length} 行
        </span>
        <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
          清空选择
        </Button>
      </div>
      <PcMobData
        columns={columns}
        data={pageRows()}
        rowKey={row => row.id}
        selectable
        selectedKeys={selected()}
        allChecked={allChecked()}
        someChecked={someChecked()}
        onSelect={(key, checked) =>
          setSelected(list => (checked ? [...list, key] : list.filter(item => item !== key)))
        }
        onSelectAll={checked =>
          setSelected(checked ? [...selectableIds()] : [])
        }
        emptyText="暂无作品"
      />
      <Pagination
        page={page()}
        pageSize={pageSize}
        total={ALL_ROWS.length}
        onChange={setPage}
      />
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 弹层与反馈
 * ------------------------------------------------------------------ */

function OverlaySection() {
  const [modalOpen, setModalOpen] = createSignal(false)

  const askConfirm = async () => {
    const ok = await confirmDialog({
      title: '删除确认',
      message: '删除后不可恢复，确定继续吗？',
      confirmText: '删除',
      danger: true,
    })
    if (ok) toast.success('已删除')
    else toast.info('已取消')
  }

  return (
    <section class="demo-section">
      <h2>
        Modal / Confirm / Toast <span>命令式 API</span>
      </h2>
      <div class="demo-row">
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          打开弹窗
        </Button>
        <Button onClick={askConfirm}>删除确认</Button>
        <Button variant="ghost" onClick={() => toast.success('操作成功')}>
          success
        </Button>
        <Button variant="ghost" onClick={() => toast.error('操作失败')}>
          error
        </Button>
        <Button variant="ghost" onClick={() => toast.info('普通提示')}>
          info
        </Button>
      </div>

      <Modal
        open={modalOpen()}
        title="新建作品"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button onClick={() => setModalOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false)
                toast.success('已保存')
              }}
            >
              保存
            </Button>
          </>
        }
      >
        <div class="demo-stack">
          <InputField label="标题" placeholder="请输入标题" />
          <TextareaField label="正文" placeholder="请输入正文" rows={4} />
        </div>
      </Modal>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 颜色 / 图片
 * ------------------------------------------------------------------ */

function ColorImageSection() {
  const [color, setColor] = createSignal('#9a5b33')

  return (
    <section class="demo-section">
      <h2>
        ColorPicker / EWImage <span>ColorPicker 由 ew-color-picker 驱动</span>
      </h2>
      <div class="demo-grid">
        <ColorPicker
          label="强调色"
          value={color()}
          onChange={setColor}
          presets={['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4', '#1e2b3a', '#e8e4dd']}
        />
        <div class="demo-stack">
          <Button
            variant="primary"
            onClick={() => {
              setCssVar('--ew-accent', color())
              toast.success(`已把 --ew-accent 覆写为 ${color()}`)
            }}
          >
            运行时覆写 --ew-accent
          </Button>
          <div class="demo-row" style={{ margin: 0 }}>
            <EWImage
              src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=240&h=160&fit=crop"
              alt="示例图"
              width={120}
              height={80}
              radius="8px"
            />
            <EWImage src="https://invalid.example.com/missing.png" width={120} height={80} />
            <EWImage width={120} height={80} placeholderText="无图" />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * Headless 用法
 * ------------------------------------------------------------------ */

const HEADLESS_OPTIONS: SelectOption[] = [
  { label: '最新发布', value: 'latest' },
  { label: '阅读最多', value: 'hot' },
  { label: '最近更新', value: 'updated' },
]

function HeadlessSection() {
  const [value, setValue] = createSignal('latest')
  const select = useSelect({
    options: () => HEADLESS_OPTIONS,
    value,
    onChange: setValue,
  })

  return (
    <section class="demo-section">
      <h2>
        Headless <span>useSelect 自定义结构与样式</span>
      </h2>
      <p class="demo-note">只复用行为与 a11y 属性，DOM 和样式完全自己写。</p>
      <div class="demo-hs" ref={select.setRootRef}>
        <button type="button" class="demo-hs-trigger" {...select.getTriggerProps()}>
          {select.selected()?.label ?? '请选择排序'}
          <span>{select.open() ? '▴' : '▾'}</span>
        </button>
        <Show when={select.open()}>
          <ul class="demo-hs-menu" data-ew-popover {...select.getMenuProps()}>
            <For each={HEADLESS_OPTIONS}>
              {(option, index) => (
                <li class="demo-hs-item" {...select.getItemProps(option, index())}>
                  {option.label}
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
      <pre class="demo-code" style={{ 'margin-top': '16px' }}>
        {`const select = useSelect({ options, value, onChange })
<button {...select.getTriggerProps()}>{select.selected()?.label}</button>
<ul {...select.getMenuProps()}>...</ul>`}
      </pre>
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * 页面
 * ------------------------------------------------------------------ */

function App() {
  return (
    <div class="demo">
      <header class="demo-head">
        <div>
          <h1>ew-solid-ui</h1>
          <p>Solid.js + TypeScript + 原生 CSS 变量主题 · 示例页</p>
        </div>
        <ThemeSwitcher />
      </header>

      <ButtonSection />
      <FieldSection />
      <ChoiceSection />
      <TableSection />
      <OverlaySection />
      <ColorImageSection />
      <HeadlessSection />

      <footer class="demo-foot">
        pnpm dev 本地预览 · pnpm build 产出 dist · 主题只切换 data-theme 属性
      </footer>

      <ConfirmHost />
      <Toasts />
    </div>
  )
}

render(
  () => (
    <ThemeProvider>
      <App />
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)
