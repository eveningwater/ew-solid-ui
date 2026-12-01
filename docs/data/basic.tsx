import { For, Show, createSignal } from 'solid-js'
import {
  AutoImage,
  Badge,
  Button,
  ChipGroup,
  CodeBlock,
  EWImage,
  Icon,
  Link,
  Markdown,
  Paragraph,
  StatusBadge,
  Text,
  Title,
  Tooltip,
  brandIconPaths,
  iconPaths,
  type BadgeTone,
  type ChipOption,
  type IconName,
} from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

/* ---------------- Button ---------------- */

function ButtonIconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary">
          <Icon name="plus" size="sm" />
          {t('New', '新建')}
        </Button>
        <Button>
          <Icon name="download" size="sm" />
          {t('Export', '导出')}
        </Button>
        <Button variant="danger">
          <Icon name="trash" size="sm" />
          {t('Delete', '删除')}
        </Button>
        <Button variant="ghost" aria-label={t('Search', '搜索')}>
          <Icon name="search" size="sm" />
        </Button>
      </div>
      <div class="doc-row">
        <Button variant="primary" disabled>
          {t('Saving', '保存中')}
        </Button>
        <Button variant="link">{t('View details', '查看详情')}</Button>
      </div>
    </div>
  )
}

function ButtonBlockDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Button variant="primary" block>
        {t('Sign in', '登录')}
      </Button>
      <Button block>
        <Icon name="link" size="sm" />
        {t('Continue with a third-party account', '使用第三方账号登录')}
      </Button>
      <Button variant="ghost" block disabled>
        {t('Guest mode (unavailable)', '游客模式（不可用）')}
      </Button>
    </div>
  )
}

function ButtonDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button>{t('Default', '默认')}</Button>
        <Button variant="primary">{t('Primary', '主要')}</Button>
        <Button variant="danger">{t('Danger', '危险')}</Button>
        <Button variant="ghost">{t('Ghost', '幽灵')}</Button>
        <Button variant="link">{t('Link', '链接')}</Button>
        <Button variant="text">{t('Text', '文本')}</Button>
        <Button disabled>{t('Disabled', '禁用')}</Button>
      </div>
      <div class="doc-row">
        <Button size="sm" variant="primary">
          {t('Small', '小号')}
        </Button>
        <Button variant="primary">{t('Medium', '中号')}</Button>
        <Button size="lg" variant="primary">
          {t('Large', '大号')}
        </Button>
        <Button href="https://www.eveningwater.com" target="_blank" variant="ghost">
          {t('External link', '外链')}
        </Button>
      </div>
    </div>
  )
}

/* ---------------- Icon ---------------- */

const ICON_NAMES = [...Object.keys(iconPaths), ...Object.keys(brandIconPaths)] as IconName[]

/** 0.0.5 新增的图标：图标墙上打版本角标，新增图标时同步维护 */
const ICONS_ADDED_IN_005 = new Set<string>([
  'dashboard',
  'chart-pie',
  'trending-up',
  'trending-down',
  'activity',
  'table',
  'users',
  'user-plus',
  'building',
  'briefcase',
  'log-in',
  'log-out',
  'key',
  'credit-card',
  'wallet',
  'money',
  'shopping-cart',
  'package',
  'truck',
  'receipt',
  'gift',
  'phone',
  'mobile',
  'printer',
  'wifi',
  'server',
  'save',
  'share',
  'undo',
  'redo',
  'history',
  'archive',
  'inbox',
  'clipboard',
  'qr-code',
  'play',
  'pause',
  'volume-x',
  'help',
  'dots-vertical',
  // 品牌图标同样是 0.0.5 新增
  'github',
  'gitee',
  'gitcode',
])

function IconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-note">{t('Badge 0.0.5 marks icons added in this release.', '带 0.0.5 角标的为本次新增图标。')}</div>
      <div class="doc-icon-grid">
        <For each={ICON_NAMES}>
          {name => (
            <div class="doc-icon-cell" classList={{ 'doc-icon-cell--new': ICONS_ADDED_IN_005.has(name) }}>
              <Icon name={name} size="lg" />
              <span>{name}</span>
              <Show when={ICONS_ADDED_IN_005.has(name)}>
                <span class="doc-icon-cell__badge" title={t('Added in 0.0.5', '0.0.5 新增')}>
                  0.0.5
                </span>
              </Show>
            </div>
          )}
        </For>
      </div>
      <div class="doc-row">
        <Icon name="success" size="sm" />
        <Icon name="warning" size="md" color="var(--ew-warn)" />
        <Icon name="info" size="lg" color="var(--ew-accent)" />
        <Icon name="loading" size="md" spin />
      </div>
    </div>
  )
}

const ICON_SIZES = ['xs', 'sm', 'md', 'lg'] as const

function IconSizeColorDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ gap: '18px' }}>
        <For each={ICON_SIZES}>
          {size => (
            <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
              <Icon name="spark" size={size} />
              <span class="doc-note">{size}</span>
            </div>
          )}
        </For>
        <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
          <Icon name="spark" size={32} />
          <span class="doc-note">32</span>
        </div>
      </div>
      <div class="doc-row" style={{ gap: '16px' }}>
        <Icon name="success" size="lg" color="var(--ew-ok)" />
        <Icon name="warning" size="lg" color="var(--ew-warn)" />
        <Icon name="error" size="lg" color="var(--ew-danger)" />
        <Icon name="info" size="lg" color="var(--ew-accent)" />
      </div>
      <div class="doc-note">
        {t(
          'size accepts the xs / sm / md / lg presets or a pixel number; color inherits currentColor by default.',
          'size 支持 xs / sm / md / lg 预设与数字像素，color 缺省继承 currentColor。',
        )}
      </div>
    </div>
  )
}

function IconSpinA11yDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Icon name="loading" spin ariaLabel={t('Loading', '加载中')} />
        <Icon name="refresh" spin color="var(--ew-accent)" ariaLabel={t('Refreshing', '刷新中')} />
        <Icon name="loading" size="lg" spin />
      </div>
      <div class="doc-row">
        <Icon name="user" ariaLabel={t('User avatar', '用户头像')} />
        <Icon name="chevron-right" strokeWidth={2.5} ariaLabel={t('Expand', '展开')} />
        <Icon name="close" size="sm" />
      </div>
      <div class="doc-note">
        {t(
          'spin rotates the icon at a constant speed; ariaLabel becomes the accessible name, without it the icon is hidden from screen readers.',
          'spin 让图标匀速旋转；传 ariaLabel 会作为可访问名称，不传时对读屏隐藏。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Chip ---------------- */

const chipOptions = (t: (en: string, zh: string) => string): ChipOption[] => [
  { value: 'all', label: t('All', '全部'), count: 42 },
  { value: 'poem', label: t('Poems', '诗词'), count: 18 },
  { value: 'essay', label: t('Essays', '散文'), count: 15 },
  { value: 'draft', label: t('Drafts', '草稿'), count: 0, disabled: true },
]

function ChipDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('all')
  return (
    <div class="doc-col">
      <ChipGroup options={chipOptions(t)} value={value()} onChange={setValue} />
      <ChipGroup options={chipOptions(t)} value="poem" onChange={() => {}} size="sm" />
    </div>
  )
}

function ChipAllowEmptyDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('poem')
  return (
    <div class="doc-col">
      <ChipGroup options={chipOptions(t)} value={value()} onChange={setValue} allowEmpty />
      <div class="doc-note">
        {t('Selected: ', '当前选中：')}
        {value() || t('(none)', '（未选中）')}
        {t('; click the active chip again to clear it.', '；再次点击已选中项即可取消。')}
      </div>
    </div>
  )
}

const chipTags = (t: (en: string, zh: string) => string): ChipOption[] => [
  { value: 'all', label: t('All', '全部') },
  { value: 'tech', label: t('Tech', '技术') },
  { value: 'design', label: t('Design', '设计') },
  { value: 'ops', label: t('Ops', '运维') },
]

function ChipSizeDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('all')
  return (
    <div class="doc-col">
      <div class="doc-col" style={{ gap: '6px' }}>
        <span class="doc-note">{t('md (default)', 'md（默认）')}</span>
        <ChipGroup options={chipTags(t)} value={value()} onChange={setValue} />
      </div>
      <div class="doc-col" style={{ gap: '6px' }}>
        <span class="doc-note">{t('sm (compact)', 'sm（紧凑）')}</span>
        <ChipGroup options={chipTags(t)} value={value()} onChange={setValue} size="sm" />
      </div>
      <div class="doc-note">
        {t(
          'Without count no counter badge is rendered; both groups share the same controlled value.',
          '不传 count 时不渲染计数角标，两组共享同一个受控 value。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Badge ---------------- */

const TONES: BadgeTone[] = ['default', 'muted', 'primary', 'success', 'warning', 'danger']

function BadgeDemo() {
  return (
    <div class="doc-row">
      <For each={TONES}>{tone => <StatusBadge label={tone} tone={tone} />}</For>
    </div>
  )
}

function BadgeChildrenDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <StatusBadge tone="success">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="check" size="xs" />
            {t('Approved', '已通过')}
          </span>
        </StatusBadge>
        <StatusBadge tone="warning">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="clock" size="xs" />
            {t('In review', '审核中')}
          </span>
        </StatusBadge>
        <StatusBadge tone="danger">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="close" size="xs" />
            {t('Rejected', '已驳回')}
          </span>
        </StatusBadge>
      </div>
      <div class="doc-note">
        {t(
          'Without label you can pass arbitrary JSX as children, e.g. an Icon inside the badge.',
          '不传 label 时可用 children 传任意 JSX，例如在徽章里放 Icon。',
        )}
      </div>
    </div>
  )
}

const articleRows = (
  t: (en: string, zh: string) => string,
): { name: string; label: string; tone: BadgeTone }[] => [
  {
    name: t('Homepage redesign', '首页改版方案'),
    label: t('Published', '已发布'),
    tone: 'success',
  },
  {
    name: t('Editor shortcuts guide', '编辑器快捷键说明'),
    label: t('In review', '审核中'),
    tone: 'warning',
  },
  {
    name: t('Legacy migration guide', '旧版迁移指南'),
    label: t('Offline', '已下线'),
    tone: 'muted',
  },
  { name: t('Untitled draft', '未命名草稿'), label: t('Draft', '草稿'), tone: 'default' },
]

function BadgeListDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <For each={articleRows(t)}>
        {row => (
          <div class="doc-row" style={{ 'justify-content': 'space-between' }}>
            <Text ellipsis>{row.name}</Text>
            <StatusBadge label={row.label} tone={row.tone} />
          </div>
        )}
      </For>
      <div class="doc-note">
        {t(
          'Badges express tone only; mapping business states to colors is up to the consumer.',
          '徽章只表达色调，具体业务状态与颜色的映射由使用方维护。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Image ---------------- */

const SAMPLE_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a5b33"/><stop offset="1" stop-color="#2d8f73"/></linearGradient></defs><rect width="240" height="160" fill="url(#g)"/></svg>',
  )

const galleryImage = (from: string, to: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/></svg>`,
  )

const GALLERY = [
  galleryImage('#9a5b33', '#2d8f73'),
  galleryImage('#3b5b9a', '#8f2d6b'),
  galleryImage('#b4802d', '#2d7f8f'),
]

function ImageDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <EWImage
        src={SAMPLE_IMG}
        alt={t('Sample image', '示例图')}
        width={160}
        height={100}
        radius="8px"
      />
      <EWImage width={160} height={100} />
      <EWImage src="https://invalid.example.com/missing.png" width={160} height={100} />
      <EWImage
        src={GALLERY[1]}
        alt={t('Gallery', '画廊')}
        width={160}
        height={100}
        previewImgs={GALLERY}
        previewIndex={1}
      />
    </div>
  )
}

const FIT_MODES = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const

function ImageFitDemo() {
  return (
    <div class="doc-grid">
      <For each={FIT_MODES}>
        {fit => (
          <div class="doc-col" style={{ gap: '6px' }}>
            <EWImage
              src={GALLERY[0]}
              alt={fit}
              width={160}
              height={100}
              fit={fit}
              radius="8px"
              preview={false}
            />
            <span class="doc-note">fit: {fit}</span>
          </div>
        )}
      </For>
    </div>
  )
}

function ImageStateDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src="/missing-cover.png"
            fallback={SAMPLE_IMG}
            width={160}
            height={100}
            radius="8px"
            alt={t('Fallback image', '失败兜底')}
          />
          <span class="doc-note">{t('Load failed → fallback', '加载失败 → fallback')}</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            width={160}
            height={100}
            placeholderText={t('No cover', '暂无封面')}
          />
          <span class="doc-note">{t('No src → placeholder', '无 src → 占位')}</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src={SAMPLE_IMG}
            width={160}
            height={100}
            radius="8px"
            preview={false}
            alt={t('Preview disabled', '关闭预览')}
          />
          <span class="doc-note">preview: false</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src={GALLERY[2]}
            width={160}
            height={100}
            radius="8px"
            previewImgs={GALLERY}
            alt={t('Gallery', '画廊')}
          />
          <span class="doc-note">{t('previewImgs gallery', 'previewImgs 画廊')}</span>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'Click an image with preview enabled to open the viewer; in gallery mode you can switch back and forth and jump via thumbnails.',
          '点击带预览的图片可打开大图，画廊模式下还能左右切换与缩略图跳转。',
        )}
      </div>
    </div>
  )
}

/* ---------------- AutoImage ---------------- */

const LONG_IMG = (() => {
  const lines = Array.from({ length: 40 }, (_, index) => {
    const width = 180 + ((index * 37) % 210)
    return `<rect x="24" y="${150 + index * 26}" width="${width}" height="10" rx="5" fill="#d8cfc2"/>`
  }).join('')
  const cards = [0, 1]
    .map(
      index =>
        `<rect x="${24 + index * 216}" y="${
          150 + 40 * 26 + 24
        }" width="196" height="120" rx="12" fill="${index ? '#2d8f73' : '#9a5b33'}"/>`,
    )
    .join('')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="1400">` +
    `<rect width="480" height="1400" fill="#fffdf8"/>` +
    `<rect width="480" height="96" fill="#9a5b33"/>` +
    `<text x="24" y="60" font-size="26" fill="#ffffff" font-family="sans-serif">Long image · Product spec</text>` +
    `<rect x="24" y="118" width="120" height="14" rx="7" fill="#e7e1d6"/>` +
    lines +
    cards +
    `<rect x="24" y="1310" width="432" height="56" rx="12" fill="#8f2d6b"/>` +
    `<text x="240" y="1346" font-size="20" fill="#ffffff" text-anchor="middle" font-family="sans-serif">Page footer</text>` +
    `</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
})()

function AutoImageDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '520px' }}>
      <AutoImage src={LONG_IMG} scale={16 / 9} alt={t('Long image', '长图')} />
      <AutoImage
        src={LONG_IMG}
        scale={2}
        direction="horizontal"
        alt={t('Long image (vertical follow)', '长图（纵向跟随）')}
      />
    </div>
  )
}

const AUTO_SCALES = [
  { scale: 4 / 3, label: '4 : 3' },
  { scale: 1, label: '1 : 1' },
  { scale: 21 / 9, label: '21 : 9' },
]

function AutoImageScaleDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <For each={AUTO_SCALES}>
          {item => (
            <div class="doc-col" style={{ gap: '6px' }}>
              <AutoImage
                src={LONG_IMG}
                scale={item.scale}
                alt={`${item.label} ${t('crop', '裁剪')}`}
              />
              <span class="doc-note">scale: {item.label}</span>
            </div>
          )}
        </For>
      </div>
      <div class="doc-note">
        {t(
          'scale is an aspect ratio, not a zoom factor — larger values crop a flatter region.',
          'scale 是宽高比而不是缩放倍数，数值越大裁剪出来的区域越扁。',
        )}
      </div>
    </div>
  )
}

function AutoImageDirectionDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <div class="doc-col" style={{ gap: '6px' }}>
          <AutoImage
            src={LONG_IMG}
            scale={2}
            direction="vertical"
            alt={t('Follows horizontal movement', '跟随横向移动')}
          />
          <span class="doc-note">direction: vertical</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <AutoImage
            src={LONG_IMG}
            scale={2}
            direction="horizontal"
            alt={t('Follows vertical movement', '跟随纵向移动')}
          />
          <span class="doc-note">direction: horizontal</span>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'The hover zoom layer follows the cursor: vertical tracks horizontal movement, horizontal tracks vertical movement.',
          '悬停放大层跟随光标：vertical 跟随横向位移，horizontal 跟随纵向位移。',
        )}
      </div>
    </div>
  )
}


/* ---------------- Tooltip ---------------- */

function TooltipDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip content={t('Top tooltip', '上方提示')}>
          <Button>{t('Top', '上')}</Button>
        </Tooltip>
        <Tooltip content={t('Right tooltip', '右侧提示')} placement="right">
          <Button>{t('Right', '右')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Bottom tooltip, wraps to a second line', '下方提示，换行看看效果')}
          placement="bottom"
        >
          <Button>{t('Bottom', '下')}</Button>
        </Tooltip>
        <Tooltip content={t('Left tooltip', '左侧提示')} placement="left" effect="dark">
          <Button>{t('Left', '左')}</Button>
        </Tooltip>
        <Tooltip content={t('Click to trigger', '点击触发')} trigger="click">
          <Button variant="ghost">{t('Click', '点击')}</Button>
        </Tooltip>
        <Tooltip
          content={
            <span class="doc-row" style={{ gap: '6px' }}>
              <Icon name="info" size="sm" />
              {t('Supports JSX content', '支持 JSX 内容')}
            </span>
          }
        >
          <Button variant="ghost">{t('JSX content', 'JSX 内容')}</Button>
        </Tooltip>
        <Tooltip content={t('Disabled', '已禁用')} disabled>
          <Button variant="ghost">{t('Disabled', '禁用')}</Button>
        </Tooltip>
      </div>
      <div class="doc-note">
        {t(
          'hover / click / focus / contextmenu triggers with automatic flipping and positioning.',
          '支持 hover / click / focus / contextmenu 触发，自动翻转定位。',
        )}
      </div>
    </div>
  )
}

function TooltipDelayDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip content={t('Appears instantly', '立即出现')} showAfter={0}>
          <Button>{t('No delay', '无延迟')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Appears after a 500ms hover', '停留 500ms 后出现')}
          showAfter={500}
          hideAfter={200}
        >
          <Button>{t('500ms delay', '延迟 500ms')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Dark popper without an arrow', '深色浮层，不带箭头')}
          effect="dark"
          showArrow={false}
        >
          <Button variant="ghost">{t('No arrow', '无箭头')}</Button>
        </Tooltip>
        <Tooltip content={t('16px gap from the trigger', '与触发元素间距 16px')} offset={16}>
          <Button variant="ghost">offset</Button>
        </Tooltip>
        <Tooltip content={t('Appears on focus', '聚焦时出现')} trigger="focus">
          <Button variant="ghost">{t('focus trigger', 'focus 触发')}</Button>
        </Tooltip>
      </div>
      <div class="doc-note">
        {t(
          'showAfter / hideAfter control hover delays and offset adjusts the gap between the popper and the trigger.',
          'showAfter / hideAfter 控制悬停延迟，offset 调整浮层与触发元素的间距。',
        )}
      </div>
    </div>
  )
}

function TooltipControlledDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip
          content={t('Controlled tooltip', '受控显示的提示')}
          trigger="click"
          visible={open()}
          onVisibleChange={setOpen}
        >
          <Button>{t('Click to trigger', '点击触发')}</Button>
        </Tooltip>
        <Button variant="ghost" onClick={() => setOpen(!open())}>
          {open() ? t('Collapse tooltip', '收起提示') : t('Expand tooltip', '展开提示')}
        </Button>
        <StatusBadge label={open() ? 'open' : 'closed'} tone={open() ? 'success' : 'muted'} />
      </div>
      <div class="doc-note">
        {t(
          'Passing visible makes it controlled: interaction is only reported through onVisibleChange and the consumer owns the state.',
          '传入 visible 后进入受控模式，交互只通过 onVisibleChange 通知，显示状态由使用方维护。',
        )}
      </div>
    </div>
  )
}

/* ---------------- CodeBlock ---------------- */

const FOLD_SNIPPET = `import { createSignal } from 'solid-js'
import { Button, CodeBlock } from 'ew-solid-ui'

export function Playground() {
  const [code, setCode] = createSignal('<Button variant="primary">Save</Button>')
  const [language, setLanguage] = createSignal('tsx')

  const reset = () => {
    setCode('<Button variant="primary">Save</Button>')
    setLanguage('tsx')
  }

  return (
    <div class="playground">
      <Button size="sm" onClick={reset}>
        Reset
      </Button>
      <CodeBlock code={code()} language={language()} collapsible maxHeight={200} />
    </div>
  )
}`

function CodeBlockCollapsibleDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <CodeBlock
        language="ts"
        title={t('Collapsible code', '折叠代码')}
        code={FOLD_SNIPPET}
        collapsible
        maxHeight={150}
      />
      <div class="doc-note">
        {t(
          'collapsible enables the fold toggle, maxHeight sets the collapsed height and defaultExpanded controls the initial state.',
          'collapsible 打开后可折叠，maxHeight 决定收起时的高度，defaultExpanded 控制初始展开状态。',
        )}
      </div>
    </div>
  )
}

function CodeBlockLanguageDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <CodeBlock
        language="bash"
        title={t('Install', '安装')}
        copyable={false}
        code="pnpm add ew-solid-ui"
      />
      <CodeBlock
        language="json"
        title={t('Theme config', '主题配置')}
        code={'{\n  "accent": "#9a5b33",\n  "radius": "8px"\n}'}
      />
      <CodeBlock language="css" title="CSS" code={'.ew-card {\n  border-radius: 8px;\n}'} />
      <CodeBlock
        language="unknown-lang"
        title={t('Unregistered language', '未注册语言')}
        code={'<custom-widget ratio="4 / 3" />'}
        wrap
      />
      <div class="doc-note">
        {t(
          'Only common languages are registered; unregistered ones render as plain text just like plaintext.',
          '只注册了常用语言，未注册的语言与 plaintext 一样按纯文本渲染。',
        )}
      </div>
    </div>
  )
}

/* ---------------- 导出 ---------------- */

function TypographyDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Title level={2}>{t('Heading level 2', '标题二号')}</Title>
      <Text>
        {t('Body text supports ', '默认正文，支持')}
        <Text strong>{t('bold', '加粗')}</Text>
        {', '}
        <Text type="secondary">{t('secondary color', '次要色')}</Text>
        {', '}
        <Text code>code</Text>
        {', '}
        <Text mark>{t('highlight', '高亮')}</Text>
        {', '}
        <Text delete>{t('strikethrough', '删除线')}</Text>
        {t('.', '。')}
      </Text>
      <Paragraph ellipsis={{ rows: 2 }}>
        {t(
          'This paragraph demonstrates multi-line ellipsis: the layout truncates by line count and appends an ellipsis, useful for card summaries and space-constrained list descriptions. ',
          '这是一段用于演示多行省略的段落：排版系统会按行数截断并显示省略号，适用于卡片摘要、列表描述等空间受限的场景。',
        )}
        {t(
          'More text is appended so the content exceeds two lines and triggers the truncation.',
          '继续补充一些文字，确保内容超过两行，从而触发省略效果。',
        )}
      </Paragraph>
      <div class="doc-row">
        <Text copyable>{t('Copyable text', '可复制的文本')}</Text>
        <Link href="#/zh/button">{t('Go to Button', '跳转到 Button')}</Link>
        <Link href="#/zh/card" underline={false}>
          {t('Link without underline', '无下划线链接')}
        </Link>
      </div>
    </div>
  )
}

const TYPO_TYPES = ['default', 'secondary', 'success', 'warning', 'danger'] as const
const TITLE_LEVELS = [3, 4, 5] as const

function TypographyLevelDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <For each={TITLE_LEVELS}>
        {level => <Title level={level}>{t(`Heading level ${level}`, `标题 ${level} 级`)}</Title>}
      </For>
      <div class="doc-row">
        <For each={TYPO_TYPES}>{type => <Text type={type}>{type}</Text>}</For>
      </div>
      <div class="doc-row">
        <Text strong>{t('Bold', '加粗')}</Text>
        <Text italic>{t('Italic', '斜体')}</Text>
        <Text underline>{t('Underline', '下划线')}</Text>
        <Text delete>{t('Strikethrough', '删除线')}</Text>
        <Text code>const a = 1</Text>
        <Text mark>{t('Highlight', '高亮')}</Text>
      </div>
      <div class="doc-note">
        {t(
          'Title level maps to h1 - h5, this demo shows levels 3 - 5; Text type picks the semantic color.',
          'Title 的 level 对应 h1 - h5，示例展示 3 - 5 级；Text 的 type 决定语义色。',
        )}
      </div>
    </div>
  )
}

function TypographyEllipsisDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Text ellipsis>
        {t(
          'Single-line ellipsis: this text is truncated with an ellipsis once it exceeds the container width.',
          '单行省略：这段文字超出容器宽度后会截断并补上省略号。',
        )}
      </Text>
      <Text ellipsis type="secondary">
        {t(
          'Secondary-colored text supports single-line ellipsis too, common in list titles and breadcrumbs.',
          '次要色文本同样支持单行省略，常用在列表标题、面包屑等空间受限的位置。',
        )}
      </Text>
      <Paragraph ellipsis={{ rows: 3 }}>
        {t(
          'Multi-line ellipsis: passing an object uses rows to control the line count, three here. More text follows to make the content long enough to trigger the three-line clamp. ',
          '多行省略：传对象形式时按 rows 控制行数，这里是三行。继续补充文字让内容足够长，从而触发三行截断的效果。',
        )}
        {t(
          'Even more text is added so the height exceeds three lines and the ellipsis shows at the end of the third line instead of the full text.',
          '再多写一些内容，确保高度超过三行，这样才能看到省略号出现在第三行末尾而不是被完整展示。',
        )}
      </Paragraph>
      <div class="doc-row">
        <Text copyable>{t('Copyable text', '可复制的文本')}</Text>
        <Link href="#/zh/button">{t('Available link', '可用链接')}</Link>
        <Link href="#/zh/button" disabled>
          {t('Disabled link', '禁用链接')}
        </Link>
      </div>
      <div class="doc-note">
        {t(
          'ellipsis: true for a single line, an object for multiple lines; copyable only applies to plain text.',
          'ellipsis 传 true 为单行、传对象为多行；copyable 仅对纯文本内容生效。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Markdown ---------------- */

/** 离线可用的示例图，避免文档站依赖外链 */
const MARKDOWN_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="100%" height="100%" fill="#f3e6da"/><text x="50%" y="52%" text-anchor="middle" font-size="30" fill="#9a5b33">ew-solid-ui</text></svg>',
)}`

const MARKDOWN_SAMPLE = `# Markdown 渲染

支持 **加粗**、*斜体*、\`行内代码\` 与 [链接](https://github.com/eveningwater/ew-solid-ui)。

> 引用块：每种节点的渲染都可以替换。

- 列表项一
- 列表项二

| 能力 | 说明 |
| --- | --- |
| 图片 | 换成 EWImage 即可大图预览 |
| 代码块 | 换成 CodeBlock 即可高亮 |

\`\`\`ts
const total = 1 + 1
\`\`\`

![示例图](${MARKDOWN_IMAGE})`

export const basicEntries: DocEntry[] = [
  {
    id: 'typography',
    group: 'basic',
    name: { zh: 'Typography 排版', en: 'Typography' },
    desc: {
      zh: 'Text / Title / Paragraph / Link 四个原子组件：语义色、加粗斜体、行内代码、省略与复制，供其他组件复用。',
      en: 'Text / Title / Paragraph / Link atoms: semantic colors, emphasis, inline code, ellipsis and copy.',
    },
    demo: () => <TypographyDemo />,
    code: `import { Link, Paragraph, Text, Title } from 'ew-solid-ui'

<Title level={2}>Heading level 2</Title>
<Text>
  Body text supports <Text strong>bold</Text>, <Text type="secondary">secondary</Text>, <Text code>code</Text>
</Text>
<Paragraph ellipsis={{ rows: 2 }}>Ellipsis after two lines…</Paragraph>
<Text copyable>Copyable text</Text>
<Link href="#/zh/button">Go to Button</Link>`,
    demos: [
      {
        title: { zh: '标题层级与语义色', en: 'Title levels and semantic colors' },
        desc: {
          zh: 'Title 的 level 对应 h1 - h5，级别越小字号越大；Text 的 type 提供五种语义色，可再叠加加粗、斜体、行内代码等样式。',
          en: 'level maps to h1–h5 with larger sizes for smaller levels; type offers five semantic colors, composable with emphasis and inline code.',
        },
        demo: () => <TypographyLevelDemo />,
        code: `import { For, Text, Title } from 'ew-solid-ui'

const levels = [3, 4, 5] as const
const types = ['default', 'secondary', 'success', 'warning', 'danger'] as const

<For each={levels}>{level => <Title level={level}>Heading level {level}</Title>}</For>
<For each={types}>{type => <Text type={type}>{type}</Text>}</For>

<Text strong>Bold</Text>
<Text italic>Italic</Text>
<Text underline>Underline</Text>
<Text delete>Strikethrough</Text>
<Text code>const a = 1</Text>
<Text mark>Highlight</Text>`,
      },
      {
        title: { zh: '省略与复制', en: 'Ellipsis and copyable' },
        desc: {
          zh: 'ellipsis 传 true 为单行省略、传对象为多行省略；copyable 为纯文本追加复制按钮。',
          en: 'ellipsis: true truncates a single line, an object clamps multiple lines; copyable appends a copy button for plain text.',
        },
        demo: () => <TypographyEllipsisDemo />,
        code: `import { Link, Paragraph, Text } from 'ew-solid-ui'

<div style={{ 'max-width': '420px' }}>
  <Text ellipsis>Single-line ellipsis: truncated with an ellipsis when too wide</Text>
  <Text ellipsis type="secondary">Secondary text supports single-line ellipsis too</Text>
  <Paragraph ellipsis={{ rows: 3 }}>The ellipsis shows only after three lines…</Paragraph>
</div>

<Text copyable>Copyable text</Text>
<Link href="#/zh/button">Available link</Link>
<Link href="#/zh/button" disabled>Disabled link</Link>`,
      },
    ],
    props: [
      { name: 'type', type: "'default' | 'secondary' | 'success' | 'warning' | 'danger'", desc: { zh: '语义色', en: 'Semantic color' } },
      { name: 'strong / italic / underline / delete', type: 'boolean', desc: { zh: '文字强调样式', en: 'Emphasis styles' } },
      { name: 'code / mark', type: 'boolean', desc: { zh: '行内代码 / 高亮', en: 'Inline code / mark' } },
      { name: 'ellipsis', type: 'boolean | { rows?: number }', desc: { zh: '单行或多行省略', en: 'Single or multi-line ellipsis' } },
      { name: 'copyable', type: 'boolean', desc: { zh: '追加复制按钮（纯文本生效）', en: 'Append copy button (text only)' } },
      { name: 'level', type: '1 | 2 | 3 | 4 | 5', default: '1', desc: { zh: 'Title 级别', en: 'Title level' } },
      { name: 'href / target / rel', type: 'string', desc: { zh: 'Link 链接属性', en: 'Link attributes' } },
    ],
  },
  {
    id: 'button',
    group: 'basic',
    name: { zh: 'Button 按钮', en: 'Button' },
    desc: {
      zh: 'variant 控制视觉、size 控制尺寸；传 href 时渲染为 <a>，路由能力交给使用方。',
      en: 'variant controls the look, size controls the scale. With href it renders an <a>; routing is left to the consumer.',
    },
    demo: () => <ButtonDemo />,
    code: `import { Button } from 'ew-solid-ui'

<Button>Default</Button>
<Button variant="primary">Primary</Button>
<Button variant="danger">Danger</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
<Button variant="text">Text</Button>

<Button size="sm" variant="primary">Small</Button>
<Button size="lg" variant="primary">Large</Button>
<Button href="/docs" variant="ghost">External / routed link</Button>`,
    demos: [
      {
        title: { zh: '图标按钮', en: 'Buttons with icons' },
        desc: {
          zh: 'children 可直接放 Icon，按顺序排列；只放图标时记得给 aria-label。',
          en: 'Put an Icon inside children; always pass aria-label for icon-only buttons.',
        },
        demo: () => <ButtonIconDemo />,
        code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary">
  <Icon name="plus" size="sm" />
  New
</Button>
<Button variant="danger">
  <Icon name="trash" size="sm" />
  Delete
</Button>
<Button variant="ghost" aria-label="Search">
  <Icon name="search" size="sm" />
</Button>`,
      },
      {
        title: { zh: '块级按钮', en: 'Block buttons' },
        desc: {
          zh: 'block 让按钮占满父容器宽度，常见于登录、结算等纵向表单。',
          en: 'block fills the parent width — handy in login or checkout forms.',
        },
        demo: () => <ButtonBlockDemo />,
        code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary" block>Sign in</Button>
<Button block>
  <Icon name="link" size="sm" />
  Continue with a third-party account
</Button>
<Button variant="ghost" block disabled>Guest mode (unavailable)</Button>`,
      },
    ],
    props: [
      {
        name: 'variant',
        type: "'default' | 'primary' | 'danger' | 'ghost' | 'link' | 'text'",
        default: "'default'",
        desc: {
          zh: '视觉变体；text 无边框无背景，用于列表项与内联触发器',
          en: 'Visual variant; text has no border or background, for list rows and inline triggers',
        },
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md'",
        desc: { zh: '控件尺寸', en: 'Control size' },
      },
      {
        name: 'href',
        type: 'string',
        desc: { zh: '存在时渲染为 <a>', en: 'Renders an <a> when provided' },
      },
      {
        name: 'block',
        type: 'boolean',
        default: 'false',
        desc: { zh: '占满父容器宽度', en: 'Fill the parent width' },
      },
      {
        name: 'onMouseDown / onMouseEnter',
        type: '(event: MouseEvent) => void',
        desc: {
          zh: '列表项等场景的鼠标事件透传，分别用于阻止聚焦转移与悬停联动',
          en: 'Mouse events forwarded to the root element for list rows (prevent focus shift, hover state)',
        },
      },
    ],
  },
  {
    id: 'icon',
    group: 'basic',
    name: { zh: 'Icon 图标', en: 'Icon' },
    desc: {
      zh: '内置 24×24 描边图标与 GitHub / Gitee / GitCode 品牌图标，颜色跟随 currentColor，零运行时依赖；带 0.0.5 角标的是本版本新增，可按名字从 iconPaths / brandIconPaths 取路径自定义。',
      en: 'Bundled 24×24 stroke icons plus GitHub / Gitee / GitCode brand marks. Color follows currentColor with zero runtime deps; icons tagged 0.0.5 are new in this release. iconPaths and brandIconPaths expose raw paths for custom use.',
    },
    demo: () => <IconDemo />,
    code: `import { Icon, iconPaths, brandIconPaths } from 'ew-solid-ui'

<Icon name="close" />
<Icon name="search" size="lg" />
<Icon name="warning" color="var(--ew-warn)" />
<Icon name="loading" spin />
<Icon name="success" ariaLabel="Completed" />

// Brand marks are filled and take no strokeWidth
<Icon name="github" />
<Icon name="gitee" ariaLabel="Gitee" />

// Grab raw paths when you need to draw the SVG yourself
const paths = iconPaths['chevron-down']`,
    demos: [
      {
        title: { zh: '尺寸与颜色', en: 'Sizes and colors' },
        desc: {
          zh: 'size 支持 xs / sm / md / lg 预设，也可直接传数字像素；color 缺省继承 currentColor。',
          en: 'size accepts the xs/sm/md/lg presets or a pixel number; color inherits currentColor by default.',
        },
        demo: () => <IconSizeColorDemo />,
        code: `import { For, Icon } from 'ew-solid-ui'

const sizes = ['xs', 'sm', 'md', 'lg'] as const

<For each={sizes}>{size => <Icon name="spark" size={size} />}</For>
<Icon name="spark" size={32} />

<Icon name="success" size="lg" color="var(--ew-ok)" />
<Icon name="warning" size="lg" color="var(--ew-warn)" />
<Icon name="error" size="lg" color="var(--ew-danger)" />
<Icon name="info" size="lg" color="var(--ew-accent)" />`,
      },
      {
        title: { zh: '旋转与无障碍', en: 'Spin and accessibility' },
        desc: {
          zh: 'spin 让图标匀速旋转（加载态常用）；传 ariaLabel 提供可访问名称，不传则对读屏隐藏。',
          en: 'spin keeps the icon rotating (loading states); ariaLabel provides an accessible name, otherwise it is hidden from AT.',
        },
        demo: () => <IconSpinA11yDemo />,
        code: `import { Icon } from 'ew-solid-ui'

<Icon name="loading" spin ariaLabel="Loading" />
<Icon name="refresh" spin color="var(--ew-accent)" ariaLabel="Refreshing" />

<Icon name="user" ariaLabel="User avatar" />
<Icon name="chevron-right" strokeWidth={2.5} ariaLabel="Expand" />
<Icon name="close" size="sm" />`,
      },
    ],
    props: [
      {
        name: 'name',
        type: 'IconName',
        desc: { zh: '图标名，见 iconPaths 与 brandIconPaths 的键', en: 'Icon name, keys of iconPaths / brandIconPaths' },
      },
      {
        name: 'size',
        type: "'xs' | 'sm' | 'md' | 'lg' | number",
        default: "'md'",
        desc: { zh: '预设尺寸或像素值', en: 'Preset size or pixel value' },
      },
      {
        name: 'color',
        type: 'string',
        desc: { zh: '颜色，默认继承 currentColor', en: 'Color, inherits currentColor by default' },
      },
      {
        name: 'ariaLabel',
        type: 'string',
        desc: {
          zh: '提供后作为可访问名称，否则对读屏隐藏',
          en: 'Accessible name; hidden from AT when omitted',
        },
      },
    ],
  },
  {
    id: 'chip',
    group: 'basic',
    name: { zh: 'ChipGroup 筛选组', en: 'ChipGroup' },
    desc: {
      zh: '受控的语义化筛选 / Tab 组，支持计数角标、禁用与可取消选中。',
      en: 'Controlled filter / tab group with counts, disabled options and optional deselect.',
    },
    demo: () => <ChipDemo />,
    code: `import { ChipGroup } from 'ew-solid-ui'

const options = [
  { value: 'all', label: 'All', count: 42 },
  { value: 'poem', label: 'Poems', count: 18 },
  { value: 'draft', label: 'Drafts', disabled: true },
]

<ChipGroup options={options} value={value()} onChange={setValue} />`,
    demos: [
      {
        title: { zh: '可取消选中', en: 'Deselectable group' },
        desc: {
          zh: 'allowEmpty 打开后，再次点击已选中项会回传空字符串，用来表达「全部 / 不限」。',
          en: 'With allowEmpty, clicking the active chip emits an empty string meaning "all / any".',
        },
        demo: () => <ChipAllowEmptyDemo />,
        code: `import { ChipGroup } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [value, setValue] = createSignal('poem')

<ChipGroup options={options} value={value()} onChange={setValue} allowEmpty />
<p>Selected: {value() || '(none)'}</p>`,
      },
      {
        title: { zh: '紧凑尺寸', en: 'Compact size' },
        desc: {
          zh: 'size 默认 md，传 sm 用于工具栏等紧凑场景；不传 count 时不渲染计数角标。',
          en: 'size defaults to md, sm fits compact toolbars; without count no counter badge is rendered.',
        },
        demo: () => <ChipSizeDemo />,
        code: `import { ChipGroup } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const tags = [
  { value: 'all', label: 'All' },
  { value: 'tech', label: 'Tech' },
]

const [value, setValue] = createSignal('all')

<ChipGroup options={tags} value={value()} onChange={setValue} />
<ChipGroup options={tags} value={value()} onChange={setValue} size="sm" />`,
      },
    ],
    props: [
      { name: 'options', type: 'ChipOption[]', desc: { zh: '可选项列表', en: 'Option list' } },
      { name: 'value', type: 'string', desc: { zh: '当前选中值', en: 'Selected value' } },
      {
        name: 'onChange',
        type: '(value: string) => void',
        desc: { zh: '选中变化回调', en: 'Selection change handler' },
      },
      {
        name: 'allowEmpty',
        type: 'boolean',
        default: 'false',
        desc: { zh: '允许取消选中', en: 'Allow deselecting' },
      },
    ],
  },
  {
    id: 'badge',
    group: 'basic',
    name: { zh: 'StatusBadge 徽章', en: 'StatusBadge' },
    desc: {
      zh: '只表达色调语义，不绑定任何业务状态值；文案由业务传入。',
      en: 'Expresses tone semantics only, never business states. Labels come from your data.',
    },
    demo: () => <BadgeDemo />,
    code: `import { StatusBadge } from 'ew-solid-ui'

<StatusBadge label="Published" tone="success" />
<StatusBadge label="Draft" tone="muted" />
<StatusBadge label="In review" tone="warning" />
<StatusBadge label="Rejected" tone="danger" />`,
    demos: [
      {
        title: { zh: '用 children 传内容', en: 'Content via children' },
        desc: {
          zh: '不传 label 时可用 children 放任意 JSX，例如图标加文案的组合。',
          en: 'Skip label and pass JSX children, e.g. an icon next to the text.',
        },
        demo: () => <BadgeChildrenDemo />,
        code: `import { Icon, StatusBadge } from 'ew-solid-ui'

<StatusBadge tone="success">
  <span class="doc-row" style={{ gap: '4px' }}>
    <Icon name="check" size="xs" />
    Approved
  </span>
</StatusBadge>
<StatusBadge tone="warning">
  <span class="doc-row" style={{ gap: '4px' }}>
    <Icon name="clock" size="xs" />
    In review
  </span>
</StatusBadge>`,
      },
      {
        title: { zh: '列表中的状态', en: 'States in a list' },
        desc: {
          zh: '把业务状态映射到 tone，标题省略、徽章右侧对齐，文案长度不同也不会错位。',
          en: 'Map business states to tones, let the title truncate and keep the badge aligned on the right.',
        },
        demo: () => <BadgeListDemo />,
        code: `import { For, StatusBadge, Text } from 'ew-solid-ui'

const rows = [
  { name: 'Homepage redesign', label: 'Published', tone: 'success' },
  { name: 'Legacy migration guide', label: 'Offline', tone: 'muted' },
] as const

<For each={rows}>
  {row => (
    <div class="doc-row" style={{ 'justify-content': 'space-between' }}>
      <Text ellipsis>{row.name}</Text>
      <StatusBadge label={row.label} tone={row.tone} />
    </div>
  )}
</For>`,
      },
    ],
    props: [
      { name: 'label', type: 'string', desc: { zh: '徽章文案', en: 'Badge label' } },
      {
        name: 'tone',
        type: "'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'",
        default: "'muted'",
        desc: { zh: '语义色调', en: 'Semantic tone' },
      },
    ],
  },
  {
    id: 'image',
    group: 'basic',
    name: { zh: 'EWImage 图片', en: 'EWImage' },
    desc: {
      zh: '统一图片组件：懒加载、加载骨架、失败兜底、object-fit、尺寸控制与点击大图预览；预览层由 ew-viewer 提供缩放、旋转、翻转与全屏。',
      en: 'Unified image: lazy loading, skeleton, fallback, object-fit, sizing and click-to-preview powered by ew-viewer (zoom, rotate, flip, fullscreen).',
    },
    demo: () => <ImageDemo />,
    code: `import { EWImage } from 'ew-solid-ui'

<EWImage src="/cover.jpg" alt="Cover" width={160} height={100} radius="8px" previewSrc="/cover@2x.jpg" />
<EWImage src={list[1]} previewImgs={list} previewIndex={1} />
<EWImage src="/broken.jpg" fallback="/placeholder.png" />
<EWImage src="/cover.jpg" preview={false} />
<EWImage width={160} height={100} placeholderText="No image" />`,
    demos: [
      {
        title: { zh: '填充模式', en: 'object-fit modes' },
        desc: {
          zh: 'fit 直接映射到 object-fit，同样尺寸下 cover 裁剪、contain 留白、fill 拉伸。',
          en: 'fit maps to object-fit: cover crops, contain letterboxes, fill stretches.',
        },
        demo: () => <ImageFitDemo />,
        code: `import { EWImage } from 'ew-solid-ui'
import { For } from 'solid-js'

const fits = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const

<For each={fits}>
  {fit => (
    <EWImage src={cover} alt={fit} width={160} height={100} fit={fit} radius="8px" preview={false} />
  )}
</For>`,
      },
      {
        title: { zh: '占位、兜底与预览开关', en: 'Placeholder, fallback and preview' },
        desc: {
          zh: '无 src 渲染占位，加载失败走 fallback，preview={false} 关闭点击预览，previewImgs 打开画廊。',
          en: 'No src renders a placeholder, failed loads use fallback, preview={false} disables the viewer and previewImgs opens a gallery.',
        },
        demo: () => <ImageStateDemo />,
        code: `import { EWImage } from 'ew-solid-ui'

<EWImage src="/missing-cover.png" fallback={cover} width={160} height={100} />
<EWImage width={160} height={100} placeholderText="No cover" />
<EWImage src={cover} width={160} height={100} preview={false} />
<EWImage src={gallery[2]} width={160} height={100} previewImgs={gallery} />`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '图片地址', en: 'Image URL' } },
      { name: 'fallback', type: 'string', desc: { zh: '加载失败兜底图', en: 'Fallback URL' } },
      {
        name: 'fit',
        type: "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'",
        default: "'cover'",
        desc: { zh: 'object-fit', en: 'object-fit' },
      },
      {
        name: 'lazy',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否懒加载', en: 'Lazy loading' },
      },
      {
        name: 'preview',
        type: 'boolean',
        default: 'true',
        desc: { zh: '点击打开大图预览，传 false 关闭', en: 'Click to preview; pass false to disable' },
      },
      {
        name: 'previewSrc',
        type: 'string',
        desc: { zh: '预览使用的高清图，缺省复用 src', en: 'Hi-res URL for preview, defaults to src' },
      },
      {
        name: 'previewImgs',
        type: 'string[]',
        desc: {
          zh: '多图预览列表，打开后可缩略图切换、左右滑动',
          en: 'Gallery list enabling thumbnails and prev/next switching',
        },
      },
      {
        name: 'previewIndex',
        type: 'number',
        desc: {
          zh: '预览初始下标，缺省按当前 src 在列表中的位置',
          en: 'Initial index; defaults to the position of src in the list',
        },
      },
    ],
  },
  {
    id: 'auto-image',
    group: 'basic',
    name: { zh: 'AutoImage 长图裁剪', en: 'AutoImage' },
    desc: {
      zh: '长图按比例裁剪出固定高度，悬停时跟随光标放大对应区域，底部进度条提示当前可见位置。',
      en: 'Crops long images to a fixed ratio and zooms the region under the cursor on hover, with a progress hint.',
    },
    demo: () => <AutoImageDemo />,
    code: `import { AutoImage } from 'ew-solid-ui'

<AutoImage src="/long.png" scale={16 / 9} alt="Long image" />
<AutoImage src="/long.png" scale={2} direction="horizontal" />`,
    demos: [
      {
        title: { zh: '不同宽高比', en: 'Different ratios' },
        desc: {
          zh: 'scale 是宽高比：4 / 3 接近封面、1 为方形、21 / 9 是超宽横幅。',
          en: 'scale is width ÷ height: 4/3 for covers, 1 for squares, 21/9 for wide banners.',
        },
        demo: () => <AutoImageScaleDemo />,
        code: `import { AutoImage } from 'ew-solid-ui'
import { For } from 'solid-js'

const ratios = [
  { scale: 4 / 3, label: '4 : 3' },
  { scale: 1, label: '1 : 1' },
  { scale: 21 / 9, label: '21 : 9' },
]

<For each={ratios}>
  {item => <AutoImage src={longImage} scale={item.scale} alt={item.label + ' crop'} />}
</For>`,
      },
      {
        title: { zh: '悬停跟随方向', en: 'Hover direction' },
        desc: {
          zh: 'direction 决定悬停放大层跟随光标的轴：vertical 跟随横向移动，horizontal 跟随纵向移动。',
          en: 'direction picks the axis the zoom layer follows: vertical tracks horizontal movement and vice versa.',
        },
        demo: () => <AutoImageDirectionDemo />,
        code: `import { AutoImage } from 'ew-solid-ui'

<AutoImage src={longImage} scale={2} direction="vertical" alt="Follows horizontal movement" />
<AutoImage src={longImage} scale={2} direction="horizontal" alt="Follows vertical movement" />`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '长图地址', en: 'Long image URL' } },
      {
        name: 'scale',
        type: 'number',
        default: '16 / 9',
        desc: { zh: '宽高比（不是缩放倍数）', en: 'Aspect ratio (not a zoom factor)' },
      },
      {
        name: 'direction',
        type: "'vertical' | 'horizontal'",
        default: "'vertical'",
        desc: { zh: '悬停放大的跟随轴', en: 'Axis followed by hover zoom' },
      },
      { name: 'alt', type: 'string', desc: { zh: '图片描述', en: 'Image alt' } },
    ],
  },
  {
    id: 'tooltip',
    group: 'basic',
    name: { zh: 'Tooltip 文字提示', en: 'Tooltip' },
    desc: {
      zh: '基于 @ew-color-picker/tooltip 的浮层提示：自动定位与翻转、四种触发方式、显示/隐藏延迟，样式映射到组件库令牌。',
      en: 'Powered by @ew-color-picker/tooltip: auto positioning and flipping, four triggers, show/hide delays, themed with library tokens.',
    },
    demo: () => <TooltipDemo />,
    code: `import { Button, Icon, Tooltip } from 'ew-solid-ui'

<Tooltip content="Top tooltip">
  <Button>Top</Button>
</Tooltip>
<Tooltip content="Right tooltip" placement="right">
  <Button>Right</Button>
</Tooltip>
<Tooltip content="Click to trigger" trigger="click">
  <Button variant="ghost">Click</Button>
</Tooltip>
<Tooltip content={<span><Icon name="info" size="sm" /> Supports JSX</span>}>
  <Button variant="ghost">JSX content</Button>
</Tooltip>`,
    demos: [
      {
        title: { zh: '延迟与浮层细节', en: 'Delays and popper details' },
        desc: {
          zh: 'showAfter / hideAfter 控制悬停延迟，effect 切换深浅配色，offset 调整间距，showArrow 可关闭箭头。',
          en: 'showAfter/hideAfter tune hover delays, effect switches light/dark, offset adjusts spacing and showArrow hides the arrow.',
        },
        demo: () => <TooltipDelayDemo />,
        code: `import { Button, Tooltip } from 'ew-solid-ui'

<Tooltip content="Appears instantly" showAfter={0}>
  <Button>No delay</Button>
</Tooltip>
<Tooltip content="Appears after a 500ms hover" showAfter={500} hideAfter={200}>
  <Button>500ms delay</Button>
</Tooltip>
<Tooltip content="Dark popper without an arrow" effect="dark" showArrow={false}>
  <Button variant="ghost">No arrow</Button>
</Tooltip>
<Tooltip content="16px gap from the trigger" offset={16}>
  <Button variant="ghost">offset</Button>
</Tooltip>
<Tooltip content="Appears on focus" trigger="focus">
  <Button variant="ghost">focus trigger</Button>
</Tooltip>`,
      },
      {
        title: { zh: '受控显示', en: 'Controlled visibility' },
        desc: {
          zh: '传 visible 后进入受控模式，组件只通过 onVisibleChange 通知，显示状态由使用方维护。',
          en: 'Passing visible makes it controlled: the component only reports via onVisibleChange and you own the state.',
        },
        demo: () => <TooltipControlledDemo />,
        code: `import { Button, StatusBadge, Tooltip } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [open, setOpen] = createSignal(false)

<Tooltip content="Controlled tooltip" trigger="click" visible={open()} onVisibleChange={setOpen}>
  <Button>Click to trigger</Button>
</Tooltip>
<Button variant="ghost" onClick={() => setOpen(!open())}>
  {open() ? 'Collapse tooltip' : 'Expand tooltip'}
</Button>
<StatusBadge label={open() ? 'open' : 'closed'} tone={open() ? 'success' : 'muted'} />`,
      },
    ],
    props: [
      { name: 'content', type: 'string | number | HTMLElement | JSX.Element | () => JSX.Element', desc: { zh: '提示内容：文本、HTML 字符串、DOM 节点或 JSX', en: 'Tooltip content: text, HTML string, DOM node or JSX' } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '触发元素', en: 'Trigger element' } },
      {
        name: 'placement',
        type: "'top' | 'bottom' | 'left' | 'right' | ...",
        default: "'top'",
        desc: { zh: '浮层位置', en: 'Placement' },
      },
      {
        name: 'effect',
        type: "'light' | 'dark'",
        default: "'light'",
        desc: { zh: '浮层配色', en: 'Visual effect' },
      },
      {
        name: 'trigger',
        type: "'hover' | 'click' | 'focus' | 'contextmenu'",
        default: "'hover'",
        desc: { zh: '触发方式', en: 'Trigger' },
      },
      {
        name: 'visible',
        type: 'boolean',
        desc: { zh: '受控显示状态', en: 'Controlled visibility' },
      },
      {
        name: 'showAfter / hideAfter',
        type: 'number',
        desc: { zh: '显示 / 隐藏延迟（毫秒）', en: 'Show / hide delay in ms' },
      },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用提示', en: 'Disable tooltip' } },
    ],
  },

  {
    id: 'code-block',
    group: 'basic',
    name: { zh: 'CodeBlock 代码块', en: 'CodeBlock' },
    desc: {
      zh: '基于 highlight.js 的代码高亮块，内置复制按钮，颜色全部映射到主题令牌。',
      en: 'Code block powered by highlight.js with a built-in copy button; all colors map to theme tokens.',
    },
    demo: () => (
      <CodeBlock
        language="tsx"
        title="TSX"
        code={`import { Button } from 'ew-solid-ui'

<Button variant="primary">Save</Button>`}
      />
    ),
    code: `import { CodeBlock } from 'ew-solid-ui'

<CodeBlock language="tsx" title="TSX" code={source} />
<CodeBlock language="bash" code="pnpm add ew-solid-ui" />
<CodeBlock language="json" copyable={false} wrap code={json} />`,
    demos: [
      {
        title: { zh: '折叠长代码', en: 'Collapsible code' },
        desc: {
          zh: 'collapsible 打开折叠开关，maxHeight 决定收起时高度，defaultExpanded 控制初始展开状态。',
          en: 'collapsible enables the fold toggle; maxHeight sets the collapsed height and defaultExpanded the initial state.',
        },
        demo: () => <CodeBlockCollapsibleDemo />,
        code: `import { CodeBlock } from 'ew-solid-ui'

<CodeBlock
  language="ts"
  title="Collapsible code"
  code={source}
  collapsible
  maxHeight={150}
  defaultExpanded={false}
/>`,
      },
      {
        title: { zh: '按需语言与关闭复制', en: 'Languages and copy toggle' },
        desc: {
          zh: 'language 决定高亮规则（未注册语言按纯文本），copyable={false} 隐藏复制按钮，wrap 让长行换行。',
          en: 'language selects the highlight rules (unknown languages fall back to plain text), copyable={false} hides the copy button and wrap soft-wraps long lines.',
        },
        demo: () => <CodeBlockLanguageDemo />,
        code: `import { CodeBlock } from 'ew-solid-ui'

<CodeBlock language="bash" title="Install" copyable={false} code="pnpm add ew-solid-ui" />
<CodeBlock language="json" title="Theme config" code={json} />
<CodeBlock language="css" title="CSS" code={css} />
<CodeBlock language="unknown-lang" title="Unregistered language" code={snippet} wrap />`,
      },
    ],
    props: [
      {
        name: 'code',
        type: 'string',
        desc: { zh: '要高亮的源码', en: 'Source code to highlight' },
      },
      {
        name: 'language',
        type: 'string',
        default: "'plaintext'",
        desc: {
          zh: 'ts / tsx / js / jsx / css / html / json / bash / md，未注册语言按纯文本展示',
          en: 'ts / tsx / js / jsx / css / html / json / bash / md; unknown languages render as plain text',
        },
      },
      {
        name: 'title',
        type: 'string',
        desc: { zh: '头部标题，默认显示语言名', en: 'Header title, defaults to the language name' },
      },
      {
        name: 'copyable',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否展示复制按钮', en: 'Show the copy button' },
      },
      {
        name: 'wrap',
        type: 'boolean',
        default: 'false',
        desc: { zh: '长行换行（默认横向滚动）', en: 'Wrap long lines instead of horizontal scrolling' },
      },
      {
        name: 'collapsible',
        type: 'boolean',
        default: 'false',
        desc: { zh: '代码过长时展示折叠开关', en: 'Show a fold toggle for long snippets' },
      },
      {
        name: 'defaultExpanded',
        type: 'boolean',
        default: 'false',
        desc: { zh: '折叠状态下是否默认展开', en: 'Whether collapsed mode starts expanded' },
      },
      {
        name: 'maxHeight',
        type: 'number',
        default: '200',
        desc: { zh: '收起时的可视高度（px）', en: 'Visible height when collapsed (px)' },
      },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },
  {
    id: 'markdown',
    group: 'basic',
    name: { zh: 'Markdown 渲染', en: 'Markdown' },
    desc: {
      zh: 'marked 只做词法解析，节点交给 Solid 渲染；components 可以替换任意节点渲染，例如图片换成 EWImage 接入大图预览、代码块换成 CodeBlock 做高亮。',
      en: 'marked only tokenizes the source and Solid renders the nodes; components can replace any node renderer, e.g. images with EWImage preview or code blocks with CodeBlock highlighting.',
    },
    badge: { zh: '0.0.5 新增', en: 'New in 0.0.5' },
    demo: () => (
      <Markdown
        content={MARKDOWN_SAMPLE}
        components={{
          image: ({ src, alt }) => (
            <EWImage src={src} alt={alt} preview width="100%" height={200} />
          ),
          code: ({ code, lang }) => (
            <CodeBlock code={code} language={lang ?? 'ts'} copyable={false} />
          ),
        }}
      />
    ),
    code: `import { CodeBlock, EWImage, Markdown } from 'ew-solid-ui'

<Markdown
  content={markdown}
  components={{
    // 图片改用 EWImage：懒加载 + 点击大图预览
    image: ({ src, alt }) => <EWImage src={src} alt={alt} preview />,
    // 代码块改用 CodeBlock：语法高亮
    code: ({ code, lang }) => <CodeBlock code={code} language={lang ?? 'ts'} />,
  }}
/>`,
    props: [
      {
        name: 'content',
        type: 'string',
        desc: { zh: 'Markdown 源文本', en: 'Markdown source text' },
      },
      {
        name: 'components',
        type: 'MarkdownComponents',
        desc: {
          zh: '替换节点渲染：heading / paragraph / list / listItem / code / inlineCode / blockquote / hr / table / link / image / strong / em / del',
          en: 'Override node renderers: heading / paragraph / list / listItem / code / inlineCode / blockquote / hr / table / link / image / strong / em / del',
        },
      },
      {
        name: 'allowHtml',
        type: 'boolean',
        default: 'false',
        desc: { zh: '是否允许原始 HTML 直接插入，默认按纯文本展示', en: 'Insert raw HTML instead of showing it as plain text' },
      },
      {
        name: 'breaks',
        type: 'boolean',
        default: 'false',
        desc: { zh: '单个换行也渲染成 <br>', en: 'Render single newlines as <br>' },
      },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },

]
