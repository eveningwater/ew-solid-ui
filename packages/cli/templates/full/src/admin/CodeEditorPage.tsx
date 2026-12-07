import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { cn, useLocale } from 'ew-solid-ui'
import { PageContainer } from './PageContainer'

export interface AdminEditorCode {
  /** HTML 片段，默认 <div id="root"></div> */
  html?: string
  css?: string
  js: string
  /** 编辑器框架标识，默认 solid-ts */
  framework?: string
}

export interface CodeEditorPageProps {
  title?: JSX.Element | string
  subtitle?: JSX.Element | string
  extra?: JSX.Element
  code: AdminEditorCode
  /** 在线编辑器地址，默认 ew-code-editor */
  editorUrl?: string
  /** 编辑器高度，默认 560 */
  height?: number | string
  loading?: boolean
  class?: string
}

const DEFAULT_EDITOR_URL = 'https://ew-code-editor.eveningwater.com'
/** 编辑器消息监听在模块加载后才注册，ready 到达前按延迟重发 */
const RETRY_DELAYS = [0, 800, 2000, 4000, 8000]

const toSize = (value?: number | string) =>
  value === undefined ? '560px' : typeof value === 'number' ? `${value}px` : value

/**
 * 代码编辑页：内嵌在线编辑器并注入代码，
 * 通过 ready 握手 + 延迟兜底，兼容不回 ready 的旧版本编辑器。
 */
export function CodeEditorPage(props: CodeEditorPageProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'title',
    'subtitle',
    'extra',
    'code',
    'editorUrl',
    'height',
    'loading',
    'class',
  ])

  const origin = () => new URL(local.editorUrl ?? DEFAULT_EDITOR_URL).origin
  const [ready, setReady] = createSignal(false)

  let hostEl: HTMLDivElement | undefined
  let frame: HTMLIFrameElement | undefined
  let timers: ReturnType<typeof setTimeout>[] = []

  const messages = () => [
    { type: 'framework', content: local.code.framework ?? 'solid-ts' },
    { type: 'html', content: local.code.html ?? '<div id="root"></div>' },
    { type: 'css', content: local.code.css ?? '' },
    { type: 'js', content: local.code.js },
  ]

  const send = () => {
    frame?.contentWindow?.postMessage(messages(), origin())
  }

  const clearTimers = () => {
    timers.forEach(timer => clearTimeout(timer))
    timers = []
  }

  onMount(() => {
    if (!hostEl) return
    frame = document.createElement('iframe')
    frame.className = 'ew-admin-code__iframe'
    frame.title = typeof local.title === 'string' ? local.title : 'code editor'
    frame.src = local.editorUrl ?? DEFAULT_EDITOR_URL
    frame.setAttribute('allow', 'clipboard-read; clipboard-write')
    hostEl.appendChild(frame)

    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame?.contentWindow || !event.data) return
      if (event.data.type !== 'ready') return
      clearTimers()
      setReady(true)
      send()
    }

    window.addEventListener('message', onMessage)
    timers = RETRY_DELAYS.map(delay =>
      setTimeout(() => {
        if (!ready()) send()
      }, delay),
    )

    onCleanup(() => {
      window.removeEventListener('message', onMessage)
      clearTimers()
      frame?.remove()
      frame = undefined
    })
  })

  createEffect(() => {
    // 代码变化后重新注入；首次渲染由 onMount 的握手负责
    if (ready()) send()
  })

  return (
    <PageContainer
      title={local.title}
      subtitle={local.subtitle}
      extra={local.extra}
      loading={local.loading}
      class={cn('ew-admin-code', local.class)}
    >
      <div class="ew-admin-code__frame" style={{ height: toSize(local.height) }} ref={hostEl} />
      <Show when={!ready()}>
        <p class="ew-admin-code__hint">{t.admin.editorLoading}</p>
      </Show>
    </PageContainer>
  )
}
