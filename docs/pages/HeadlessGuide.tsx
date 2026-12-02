import { CodeBlock } from 'ew-solid-ui'
import type { Lang } from '../types'

const IMPORT_CODE = `// headless 层的入口，零样式、零 DOM 结构
import {
  useCopy,
  useDismiss,
  useModal,
  useSelect,
  useDatePicker,
  useStorage,
  createChat,
  useReadAloud,
  useImageCompress,
} from 'ew-solid-ui/headless'`

const COPY_CODE = `import { toast } from 'ew-solid-ui'
import { useCopy } from 'ew-solid-ui/headless'

function CopyButton(props: { text: string }) {
  const { copied, copy } = useCopy({
    duration: 1500,
    onCopied: () => toast.success('Copied'),
  })

  return (
    <button type="button" onClick={() => void copy(props.text)}>
      {copied() ? 'Copied' : 'Copy'}
    </button>
  )
}`

const STORAGE_CODE = `import { useStorage, StoreType } from 'ew-solid-ui/headless'

function ThemeSwitch() {
  const { value, setValue, remove } = useStorage('demo-theme', 'light', {
    storage: StoreType.LOCAL,   // 也可以切到 sessionStorage
  })

  return (
    <div>
      <span>{value()}</span>
      <button type="button" onClick={() => setValue(prev => (prev === 'light' ? 'dark' : 'light'))}>
        Toggle
      </button>
      <button type="button" onClick={remove}>Reset</button>
    </div>
  )
}`

const DISMISS_CODE = `import { useDismiss } from 'ew-solid-ui/headless'

const { setRootRef } = useDismiss({
  enabled: open,               // 未展开时不监听
  onDismiss: () => setOpen(false),
})

return (
  <div ref={setRootRef}>
    {/* 自己的触发器和浮层 */}
  </div>
)`

const READ_ALOUD_CODE = `import { useReadAloud } from 'ew-solid-ui/headless'

function ReadButton(props: { text: string }) {
  const { state, progress, speak, pause, resume, stop } = useReadAloud({
    text: () => props.text,          // 默认用浏览器 Web Speech
    // adapter: 后端 TTS，返回音频 URL / Blob，请求与鉴权由你实现
    // adapter: async ({ text, signal }) => {
    //   const response = await fetch('/api/tts', { method: 'POST', body: JSON.stringify({ text }), signal })
    //   return response.blob()
    // },
  })

  return (
    <button type="button" onClick={() => (state() === 'playing' ? pause() : void speak())}>
      {state()} {Math.round(progress() * 100)}%
    </button>
  )
}`

const IMAGE_COMPRESS_CODE = `import { useImageCompress } from 'ew-solid-ui/headless'

const { compress, compressing, error, result } = useImageCompress({
  maxEdge: 1920,
  maxBytes: 800 * 1024,
})

async function onChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  // 返回 { blob, width, height, mime, filename, originalSize, ... }
  const compressed = await compress(file)
  await upload(new File([compressed.blob], compressed.filename, { type: compressed.mime }))
}`

type Desc = { zh: string; en: string }

const COPY_OPTIONS: Array<{ name: string; type: string; default?: string; desc: Desc }> = [
  {
    name: 'duration',
    type: 'number',
    default: '1600',
    desc: { zh: '「已复制」状态的保持时长（毫秒）', en: 'How long the copied state stays on' },
  },
  {
    name: 'onCopied',
    type: '(text: string) => void',
    desc: { zh: '复制成功后的回调，常用来弹轻提示', en: 'Called after a successful copy, e.g. to show a toast' },
  },
]

const COPY_RETURN: Array<{ name: string; type: string; desc: Desc }> = [
  {
    name: 'copied',
    type: '() => boolean',
    desc: { zh: '是否处于「已复制」状态', en: 'Whether the copied state is active' },
  },
  {
    name: 'copy',
    type: '(text: string) => Promise<boolean>',
    desc: {
      zh: '复制文本；失败（权限被拒、空字符串）返回 false',
      en: 'Copy text; resolves false on failure (permission denied, empty string)',
    },
  },
]

const STORAGE_OPTIONS: Array<{ name: string; type: string; default?: string; desc: Desc }> = [
  {
    name: 'storage',
    type: 'StoreType',
    default: 'localStorage',
    desc: { zh: '存储区域，可切到 sessionStorage', en: 'Storage area; switch to sessionStorage when needed' },
  },
  {
    name: 'parse',
    type: `'json' | 'auto'`,
    default: 'json',
    desc: {
      zh: 'auto 只在字符串以 {、[、" 开头时按 JSON 解析，兼容历史裸字符串',
      en: 'auto only parses JSON when the string starts with {, [ or "; keeps legacy bare strings',
    },
  },
  {
    name: 'version / migrate',
    type: 'number / (oldValue, oldVersion) => T',
    desc: { zh: '数据结构升级：版本不匹配时走迁移函数', en: 'Data migration: run migrate when the stored version differs' },
  },
  {
    name: 'serializer / deserializer',
    type: '(value: T) => string / (raw: string) => T',
    desc: { zh: '自定义序列化，可支持 Date、Map、Set 等类型', en: 'Custom (de)serialization for Date, Map, Set and more' },
  },
  {
    name: 'equals',
    type: '(a: T, b: T) => boolean',
    desc: { zh: '相等判断，相等时跳过写入与通知', en: 'Equality check; skips writes and notifications when equal' },
  },
  {
    name: 'memoryFallback',
    type: 'boolean',
    default: 'true',
    desc: {
      zh: '存储不可用（SSR、隐私模式、配额满）时降级到内存',
      en: 'Fall back to memory when storage is unavailable (SSR, private mode, quota)',
    },
  },
  {
    name: 'onError',
    type: '(context: StorageErrorContext) => void',
    desc: { zh: '读写或解析失败的回调，便于接入日志上报', en: 'Called on read/write/parse errors for logging or reporting' },
  },
]

const STORAGE_RETURN: Array<{ name: string; type: string; desc: Desc }> = [
  {
    name: 'value',
    type: '() => T',
    desc: { zh: '当前值的访问器，读取即建立响应式依赖', en: 'Accessor for the current value; reads are tracked' },
  },
  {
    name: 'setValue',
    type: '(value: T | ((prev: T) => T)) => void',
    desc: { zh: '写入新值，或基于旧值计算', en: 'Write a new value or compute it from the previous one' },
  },
  {
    name: 'remove',
    type: '() => void',
    desc: { zh: '删除当前 key，值回落初始值', en: 'Remove the key and fall back to the initial value' },
  },
  {
    name: 'clear',
    type: '() => void',
    desc: { zh: '清空本库管理的所有 key', en: 'Clear every key managed by the library' },
  },
  {
    name: 'manager',
    type: 'IStorageManager<T>',
    desc: { zh: '底层管理器，可手动读快照或订阅变化', en: 'Low-level manager for snapshots and manual subscriptions' },
  },
]

const HOOKS: Array<{ name: string; use: Desc; api: string }> = [
  {
    name: 'useCopy',
    use: {
      zh: '复制到剪贴板并维护「已复制」状态，内置非安全上下文的回退方案',
      en: 'Copy to clipboard with a copied flag and a fallback for insecure contexts',
    },
    api: 'copied、copy',
  },
  {
    name: 'useDismiss',
    use: {
      zh: '浮层关闭行为：点击外部、按 Esc 时回调，返回 setRootRef 注册根元素',
      en: 'Popup dismissal: outside click and Esc, with setRootRef to register the root',
    },
    api: 'setRootRef',
  },
  {
    name: 'useModal',
    use: {
      zh: '弹窗行为：Esc / 点遮罩关闭、锁滚动、打开聚焦与关闭后还原焦点',
      en: 'Dialog behavior: Esc / mask close, scroll lock, focus in and restore on close',
    },
    api: 'getOverlayProps、getDialogProps',
  },
  {
    name: 'useSelect',
    use: {
      zh: '下拉选择：开关、单选、键盘导航与 a11y 属性',
      en: 'Select behavior: open state, single choice, keyboard navigation and a11y props',
    },
    api: 'open、selected、getTriggerProps、getMenuProps、getItemProps',
  },
  {
    name: 'useDatePicker',
    use: {
      zh: '日期选择：日历网格、视图切换、选中与清空',
      en: 'Date picker: calendar grid, view switching, picking and clearing',
    },
    api: 'weeks、displayValue、pick、prevMonth、nextMonth',
  },
  {
    name: 'createChat',
    use: {
      zh: '对话状态机：发送、流式追加、中止与重发，不依赖任何 UI',
      en: 'Chat state machine: send, stream append, abort and reload without any UI',
    },
    api: 'messages、sending、send、abort、reload',
  },
  {
    name: 'useReadAloud',
    use: {
      zh: '语音朗读：默认 Web Speech，传入 adapter 播放后端 TTS；含暂停、继续、停止与进度',
      en: 'Read aloud: Web Speech by default, backend TTS via an adapter, with pause, resume, stop and progress',
    },
    api: 'state、progress、speak、pause、resume、stop',
  },
  {
    name: 'useImageCompress',
    use: {
      zh: '上传前压缩图片：长边限制、WebP 编码、体积回落，并维护 loading / error / result',
      en: 'Pre-upload compression: long-edge limit, WebP encoding, size back-off, with loading / error / result',
    },
    api: 'compress、compressing、error、result',
  },
]

export function HeadlessGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const pick = (desc: Desc) => desc[props.lang]

  return (
    <div class="doc-page">
      <h1>{t('Headless 无头逻辑', 'Headless')}</h1>
      <p class="doc-lead">
        {t(
          '组件库分三层：纯工具函数 → headless hooks → 样式组件。headless 只提供状态与事件绑定，不渲染任何 DOM、不引入任何样式，适合你要完全自定义结构时使用。',
          'The library has three layers: pure utilities → headless hooks → styled components. Headless provides state and event wiring only — no DOM, no styles — for when you need full control over markup.',
        )}
      </p>

      <div class="doc-note">
        {t(
          'headless 的返回值都是函数（访问器）或现成的 props 对象，可以直接展开到原生元素上；同一个页面里 headless 与组件可以混用。',
          'Everything headless returns is an accessor or a ready-to-spread props object, so you can spread it onto native elements; hooks and components can be mixed freely on the same page.',
        )}
      </div>

      <h2>01 {t('引入', 'Import')}</h2>
      <CodeBlock language="ts" code={IMPORT_CODE} />

      <h2>02 useCopy</h2>
      <p class="doc-lead">
        {t(
          '复制按钮的通用逻辑：调用 copy 后进入 copied 状态，到时间自动复位；剪贴板权限被拒时会回退到临时 textarea，因此非 HTTPS 环境同样可用。',
          'Shared logic for copy buttons: copy() flips the copied flag and resets it after a delay. When the clipboard permission is denied it falls back to a temporary textarea, so it works in non-HTTPS contexts too.',
        )}
      </p>
      <CodeBlock language="tsx" code={COPY_CODE} />

      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('参数', 'Option')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('默认值', 'Default')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {COPY_OPTIONS.map(item => (
              <tr>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>
                  <code>{item.type}</code>
                </td>
                <td>{item.default ?? '-'}</td>
                <td>{pick(item.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('返回值', 'Return')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {COPY_RETURN.map(item => (
              <tr>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>
                  <code>{item.type}</code>
                </td>
                <td>{pick(item.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>03 useStorage</h2>
      <p class="doc-lead">
        {t(
          '把 localStorage / sessionStorage 变成 Solid 信号：同 key 的实例共享一份管理器，setValue 后相互同步，其他标签页写入也会自动同步；SSR 或隐私模式下自动降级到内存。',
          'Turns localStorage / sessionStorage into a Solid signal: instances sharing a key use one manager and sync with each other and across tabs. It falls back to memory under SSR or private mode.',
        )}
      </p>
      <CodeBlock language="tsx" code={STORAGE_CODE} />

      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('参数', 'Option')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('默认值', 'Default')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE_OPTIONS.map(item => (
              <tr>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>
                  <code>{item.type}</code>
                </td>
                <td>{item.default ?? '-'}</td>
                <td>{pick(item.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('返回值', 'Return')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE_RETURN.map(item => (
              <tr>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>
                  <code>{item.type}</code>
                </td>
                <td>{pick(item.desc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="doc-note">
        {t(
          '底层能力也一并从 headless 导出：getStorageManager、retainStorageManager、releaseStorageManager、clearManagedStorage、isStorageEnabled、parseStr，以及未包装的 useSolidStorage。',
          'Low-level helpers are exported too: getStorageManager, retainStorageManager, releaseStorageManager, clearManagedStorage, isStorageEnabled, parseStr and the unwrapped useSolidStorage.',
        )}
      </div>

      <p class="doc-note">
        <a
          href="https://eveningwater.github.io/ew-responsive-store/"
          target="_blank"
          rel="noreferrer"
        >
          {t('更多 API 与配置项（ew-responsive-store）', 'More API (ew-responsive-store)')} →
        </a>
      </p>

      <h2>04 {t('其他 hooks', 'Other hooks')}</h2>
      <p class="doc-lead">
        {t(
          '它们支撑着库内 Select、Modal、DatePicker、BubbleList 等组件的交互，也可以单独拿出来拼自己的 UI。',
          'They power the interactions of Select, Modal, DatePicker and BubbleList inside the library, and can be used on their own to build custom UI.',
        )}
      </p>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th>{t('Hook', 'Hook')}</th>
              <th>{t('用途', 'Purpose')}</th>
              <th>{t('主要返回', 'Main return')}</th>
            </tr>
          </thead>
          <tbody>
            {HOOKS.map(item => (
              <tr>
                <td>
                  <code>{item.name}</code>
                </td>
                <td>{pick(item.use)}</td>
                <td>
                  <code>{item.api}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CodeBlock language="tsx" code={DISMISS_CODE} />

      <p class="doc-lead">
        {t(
          '语音朗读与图片压缩同样只提供逻辑：前者默认走 Web Speech，adapter 交给调用方接后端 TTS；后者把 canvas 压缩包成 compress / compressing / error / result。',
          'Read-aloud and image compression stay logic-only too: the former uses Web Speech by default and lets the caller plug backend TTS through an adapter; the latter wraps canvas compression as compress / compressing / error / result.',
        )}
      </p>
      <CodeBlock language="tsx" code={READ_ALOUD_CODE} />
      <CodeBlock language="tsx" code={IMAGE_COMPRESS_CODE} />

      <h2>05 {t('什么时候用', 'When to use')}</h2>
      <p class="doc-lead">
        {t(
          '需要改结构、改样式，或者要接自己的设计系统时用 headless；只是常规用法时直接用组件，能少写键盘导航、焦点管理和 a11y 属性。',
          'Reach for headless when the markup, styling or design system is yours; otherwise use the styled components and skip writing keyboard navigation, focus management and a11y attributes yourself.',
        )}
      </p>
    </div>
  )
}
