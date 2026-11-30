import { CodeBlock } from 'ew-solid-ui'
import type { Lang } from '../types'

const IMPORT_CODE = `// headless 层的入口，零样式、零 DOM 结构
import { useCopy, useDismiss, useModal, useSelect, useDatePicker, createChat } from 'ew-solid-ui/headless'`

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

      <h2>03 {t('其他 hooks', 'Other hooks')}</h2>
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

      <h2>04 {t('什么时候用', 'When to use')}</h2>
      <p class="doc-lead">
        {t(
          '需要改结构、改样式，或者要接自己的设计系统时用 headless；只是常规用法时直接用组件，能少写键盘导航、焦点管理和 a11y 属性。',
          'Reach for headless when the markup, styling or design system is yours; otherwise use the styled components and skip writing keyboard navigation, focus management and a11y attributes yourself.',
        )}
      </p>
    </div>
  )
}
